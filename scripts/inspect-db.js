const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Read .env.local
const envPath = path.join(process.cwd(), '.env.local');
let env = {};
if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, 'utf8');
  content.split('\n').forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      let key = match[1];
      let value = match[2] || '';
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.substring(1, value.length - 1);
      }
      env[key] = value.trim();
    }
  });
}

const mongoUri = env.MONGO_URI || env.MONGODB_URI;

if (!mongoUri) {
  console.error("❌ MONGO_URI or MONGODB_URI not found in .env.local!");
  process.exit(1);
}

async function run() {
  console.log("Connecting to MongoDB Atlas...");
  try {
    await mongoose.connect(mongoUri);
    console.log("✅ Connected successfully!");

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    
    console.log("\n=== COLLECTIONS OVERVIEW ===");
    for (let colInfo of collections) {
      const colName = colInfo.name;
      const count = await db.collection(colName).countDocuments();
      console.log(`- Collection: ${colName} | Documents: ${count}`);
      
      if (count > 0) {
        // Find one sample and check field lengths
        const sample = await db.collection(colName).findOne();
        console.log(`  Sample keys: ${Object.keys(sample).join(', ')}`);
        
        // Let's inspect if there are large text fields
        for (let key in sample) {
          const val = sample[key];
          if (typeof val === 'string' && val.length > 5000) {
            console.log(`  ⚠️ Warning: Field "${key}" in collection "${colName}" has size ${val.length} chars! Starts with: ${val.substring(0, 100)}...`);
          }
        }
      }
    }

    console.log("\n=== DOCUMENT SIZE CHECK ===");
    for (let colInfo of collections) {
      const colName = colInfo.name;
      const docs = await db.collection(colName).find().toArray();
      let totalSize = 0;
      let largeDocsCount = 0;
      
      docs.forEach(doc => {
        const str = JSON.stringify(doc);
        totalSize += str.length;
        if (str.length > 100 * 1024) { // > 100 KB
          largeDocsCount++;
          console.log(`  ⚠️ Large Document in "${colName}": _id: ${doc._id}, Size: ${(str.length / 1024).toFixed(2)} KB`);
        }
      });
      console.log(`- Collection "${colName}" total JSON size: ${(totalSize / 1024).toFixed(2)} KB | Large docs (>100KB): ${largeDocsCount}`);
    }

    await mongoose.disconnect();
    console.log("\nDisconnected.");
  } catch (err) {
    console.error("❌ Error running inspection:", err);
  }
}

run();
