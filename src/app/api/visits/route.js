import { NextResponse } from "next/server";
import dbConnect from "../../../lib/db";
import Visit from "../../../models/Visit";

// Generate dummy visits for analytics showcase in mock mode
function generateDummyVisits() {
  const list = [];
  const paths = ["/", "/hakkinda", "/atolye", "/rezervasyon", "/yorumlar", "/basinda", "/blog", "/iletisim"];
  const browsers = ["Chrome", "Safari", "Firefox", "Edge", "Opera"];
  const devices = ["Mobil", "Desktop", "Tablet"];
  const referrers = ["https://google.com", "https://instagram.com", "", "https://facebook.com"];

  const now = new Date();
  for (let i = 0; i < 350; i++) {
    const daysAgo = Math.floor(Math.random() * 30);
    const hoursAgo = Math.floor(Math.random() * 24);
    const visitDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000) - (hoursAgo * 60 * 60 * 1000));
    
    const randomPath = paths[Math.floor(Math.random() * paths.length)];
    const randomBrowser = browsers[Math.floor(Math.random() * browsers.length)];
    const randomDevice = devices[Math.floor(Math.random() * devices.length)];
    const randomReferrer = referrers[Math.floor(Math.random() * referrers.length)];
    const randomIp = `192.168.1.${Math.floor(Math.random() * 250)}`;

    list.push({
      _id: `visit-${i}`,
      path: randomPath,
      visitedAt: visitDate.toISOString(),
      anonymizedIp: `${randomIp.split(".").slice(0, 3).join(".")}.0`,
      userAgent: "Mock User Agent",
      deviceType: randomDevice,
      browser: randomBrowser,
      referrer: randomReferrer,
      createdAt: visitDate.toISOString(),
      updatedAt: visitDate.toISOString()
    });
  }
  return list;
}

if (!global.mockVisitsStore) {
  global.mockVisitsStore = generateDummyVisits();
}

// IP Anonymizer Helper
function anonymizeIp(ip) {
  if (!ip) return "127.0.0.1";
  let target = ip;
  if (ip.startsWith("::ffff:")) {
    target = ip.substring(7);
  }
  if (target.includes(".")) {
    const parts = target.split(".");
    if (parts.length === 4) {
      return `${parts[0]}.${parts[1]}.${parts[2]}.0`;
    }
  } else if (target.includes(":")) {
    const parts = target.split(":");
    if (parts.length > 2) {
      return `${parts[0]}:${parts[1]}:${parts[2]}::0`;
    }
  }
  return target;
}

// User-Agent Parser Helper
function parseUserAgent(ua) {
  let deviceType = "Desktop";
  let browser = "Diğer";
  const lowerUa = ua.toLowerCase();

  if (lowerUa.includes("mobi") || lowerUa.includes("android") || lowerUa.includes("iphone")) {
    deviceType = "Mobil";
  } else if (lowerUa.includes("tablet") || lowerUa.includes("ipad")) {
    deviceType = "Tablet";
  }

  if (lowerUa.includes("chrome") || lowerUa.includes("crios")) {
    browser = "Chrome";
  } else if (lowerUa.includes("safari") && !lowerUa.includes("chrome") && !lowerUa.includes("chromium")) {
    browser = "Safari";
  } else if (lowerUa.includes("firefox")) {
    browser = "Firefox";
  } else if (lowerUa.includes("edge") || lowerUa.includes("edg")) {
    browser = "Edge";
  } else if (lowerUa.includes("opera") || lowerUa.includes("opr")) {
    browser = "Opera";
  }

  return { deviceType, browser };
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { path, referrer } = body;

    if (!path) {
      return NextResponse.json({ success: false, error: "Path eksik." }, { status: 400 });
    }

    // Capture connection IP
    const rawIp = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";
    const anonIp = anonymizeIp(rawIp);
    const ua = req.headers.get("user-agent") || "";
    const { deviceType, browser } = parseUserAgent(ua);

    const { mock } = await dbConnect();

    if (mock) {
      // Throttling: Check if there was a visit from same IP + path in the last 5 minutes
      const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
      const isThrottled = global.mockVisitsStore.some(
        v => v.path === path && 
             v.anonymizedIp === anonIp && 
             new Date(v.visitedAt) > fiveMinsAgo
      );

      if (isThrottled) {
        return NextResponse.json({ success: true, message: "Throttled (ignoring duplicate)" });
      }

      const newVisit = {
        _id: `visit-${Date.now()}`,
        path,
        visitedAt: new Date().toISOString(),
        anonymizedIp: anonIp,
        userAgent: ua,
        deviceType,
        browser,
        referrer: referrer || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      global.mockVisitsStore.push(newVisit);
      return NextResponse.json({ success: true });
    }

    // MongoDB Mode: Server-side throttle query
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const existing = await Visit.findOne({
      path,
      anonymizedIp: anonIp,
      visitedAt: { $gte: fiveMinsAgo }
    });

    if (existing) {
      return NextResponse.json({ success: true, message: "Throttled" });
    }

    await Visit.create({
      path,
      anonymizedIp: anonIp,
      userAgent: ua,
      deviceType,
      browser,
      referrer: referrer || ""
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/visits error:", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası." }, { status: 500 });
  }
}
