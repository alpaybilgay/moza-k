import { NextResponse } from "next/server";
import dbConnect from "../../../../../lib/db";
import Visit from "../../../../../models/Visit";
import { verifyAdmin } from "../../../../../lib/auth";

export async function GET(req) {
  try {
    if (!verifyAdmin(req)) {
      return NextResponse.json({ success: false, error: "Yetkisiz erişim." }, { status: 401 });
    }

    const { mock } = await dbConnect();

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    if (mock) {
      const visits = global.mockVisitsStore || [];

      const todayCount = visits.filter(v => new Date(v.visitedAt) >= startOfToday).length;
      const last7DaysCount = visits.filter(v => new Date(v.visitedAt) >= sevenDaysAgo).length;
      const last30DaysCount = visits.filter(v => new Date(v.visitedAt) >= thirtyDaysAgo).length;
      const totalCount = visits.length;

      // Recent 10 visits
      const recentVisits = [...visits]
        .sort((a, b) => new Date(b.visitedAt) - new Date(a.visitedAt))
        .slice(0, 10);

      // Top Pages
      const pageCounts = {};
      visits.forEach(v => {
        pageCounts[v.path] = (pageCounts[v.path] || 0) + 1;
      });
      const topPages = Object.entries(pageCounts)
        .map(([path, count]) => ({ _id: path, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Daily stats (last 7 days)
      const dailyCounts = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStr = d.toISOString().split("T")[0];
        dailyCounts[dayStr] = 0;
      }
      visits.forEach(v => {
        const dayStr = v.visitedAt.split("T")[0];
        if (dailyCounts[dayStr] !== undefined) {
          dailyCounts[dayStr]++;
        }
      });
      const dailyStats = Object.entries(dailyCounts).map(([date, count]) => ({
        _id: date,
        count
      })).sort((a, b) => a._id.localeCompare(b._id));

      return NextResponse.json({
        success: true,
        summary: {
          todayCount,
          last7DaysCount,
          last30DaysCount,
          totalCount,
          recentVisits,
          topPages,
          dailyStats
        }
      });
    }

    // MongoDB Mode queries
    const todayCount = await Visit.countDocuments({ visitedAt: { $gte: startOfToday } });
    const last7DaysCount = await Visit.countDocuments({ visitedAt: { $gte: sevenDaysAgo } });
    const last30DaysCount = await Visit.countDocuments({ visitedAt: { $gte: thirtyDaysAgo } });
    const totalCount = await Visit.countDocuments({});

    const recentVisits = await Visit.find({}).sort({ visitedAt: -1 }).limit(10);

    const topPages = await Visit.aggregate([
      { $group: { _id: "$path", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // Build last 7 days date list
    const dailyStatsData = await Visit.aggregate([
      { $match: { visitedAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$visitedAt", timezone: "+03:00" } },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Fill missing dates with 0
    const dailyStatsMap = new Map(dailyStatsData.map(d => [d._id, d.count]));
    const dailyStats = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      // Format as YYYY-MM-DD in local time
      const offset = 3 * 60 * 60 * 1000; // Local timezone offset +03:00
      const localD = new Date(d.getTime() + offset);
      const dayStr = localD.toISOString().split("T")[0];
      dailyStats.push({
        _id: dayStr,
        count: dailyStatsMap.get(dayStr) || 0
      });
    }

    return NextResponse.json({
      success: true,
      summary: {
        todayCount,
        last7DaysCount,
        last30DaysCount,
        totalCount,
        recentVisits,
        topPages,
        dailyStats
      }
    });
  } catch (error) {
    console.error("GET /api/admin/visits/summary error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}
