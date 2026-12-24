import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

async function run() {
  if (env.isProduction && !env.allowSeedInProduction) {
    throw new Error('Seeding is disabled in production. Set ALLOW_SEED_IN_PRODUCTION=true to override.');
  }

  const email = (env.adminEmail || '').trim().toLowerCase();
  const password = env.adminPassword || '';

  if (!email || !password || password.length < 8) {
    throw new Error('Please set ADMIN_EMAIL and ADMIN_PASSWORD (min 8 chars) in server/.env before seeding.');
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin account already exists for ${email}. Skipping creation.`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name: 'Restaurant Admin',
      email,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
    });
    console.log(`Admin account created for ${email}.`);
  }

  await disconnectDB();
}

run().catch(async (err) => {
  console.error('Seed admin error:', err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
