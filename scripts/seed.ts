/**
 * Seed Script: Creates the initial admin user
 * Run with: npx tsx scripts/seed.ts
 * Or: node -r tsx/cjs scripts/seed.ts
 */

import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || 'admin';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@school.edu';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';

const AdminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true });

async function startMemoryServer() {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  // keep process.env updated so other parts can read it if needed
  process.env.MONGODB_URI = uri;
  return { mongod, uri };
}

async function seed() {
  console.log('🌱 Preparing MongoDB connection...');

  let mongod: MongoMemoryServer | null = null;
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log('No MONGODB_URI found; starting in-memory MongoDB...');
    const started = await startMemoryServer();
    mongod = started.mongod;
    uri = started.uri;
  }

  console.log(`🌱 Connecting to MongoDB at ${uri}`);
  await mongoose.connect(uri!, { bufferCommands: false });
  console.log('✅ Connected');

  const Admin = mongoose.models.Admin || mongoose.model('Admin', AdminSchema);

  const existing = await Admin.findOne({ username: ADMIN_USERNAME });
  if (existing) {
    console.log('⚠️  Admin already exists. Skipping seed.');
    if (mongod) await mongod.stop();
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await Admin.create({
    username: ADMIN_USERNAME,
    email: ADMIN_EMAIL,
    password: hashedPassword,
  });

  console.log('✅ Admin user created:');
  console.log(`   Username: ${ADMIN_USERNAME}`);
  console.log(`   Email: ${ADMIN_EMAIL}`);
  console.log(`   Password: ${ADMIN_PASSWORD}`);
  console.log('\n⚠️  Please change the password after first login!');

  await mongoose.disconnect();
  if (mongod) await mongod.stop();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
