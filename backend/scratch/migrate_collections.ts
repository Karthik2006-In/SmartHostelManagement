import dotenv from 'dotenv';
dotenv.config();
import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
import mongoose from 'mongoose';

async function migrate() {
  const MONGO_URI = process.env.DATABASE_URL!;
  console.log('Connecting to MongoDB...');
  await mongoose.connect(MONGO_URI);
  console.log('Connected!');

  const db = mongoose.connection.db;
  const collections = await db.listCollections().toArray();
  const collectionNames = collections.map(c => c.name);

  // Migration pairs: [Source, Target]
  const pairs = [
    ['AuditLog', 'auditlogs'],
    ['Complaint', 'complaints'],
    ['Management', 'managements'],
    ['Outpass', 'outpasses'],
    ['Student', 'students'],
    ['SystemSetting', 'systemsettings'],
    ['User', 'users'],
    ['Warden', 'wardens']
  ];

  for (const [source, target] of pairs) {
    if (collectionNames.includes(source)) {
      console.log(`Migrating data from ${source} to ${target}...`);
      
      const sourceCol = db.collection(source);
      const targetCol = db.collection(target);
      
      const docs = await sourceCol.find({}).toArray();
      
      if (docs.length > 0) {
        // We use insertMany but handle potential duplicates if needed
        // For simplicity in a seed-stage db, we just append or merge
        // To be safe, we check for existence by ID
        for (const doc of docs) {
          await targetCol.updateOne(
            { _id: doc._id },
            { $set: doc },
            { upsert: true }
          );
        }
        console.log(`  Moved ${docs.length} documents.`);
      } else {
        console.log(`  ${source} was empty.`);
      }
      
      // Drop the old collection
      console.log(`  Dropping ${source}...`);
      await sourceCol.drop();
    } else {
      console.log(`Source collection ${source} not found, skipping.`);
    }
  }

  await mongoose.disconnect();
  console.log('\nMigration complete!');
}

migrate().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
