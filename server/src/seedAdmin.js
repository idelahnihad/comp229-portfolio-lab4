import mongoose from 'mongoose';
import { pathToFileURL } from 'node:url';
import { assertProductionConfig, config } from './config.js';
import { connectDatabase } from './db.js';
import { User } from './models/User.js';

export async function seedAdmin() {
  const email = config.admin.email.toLowerCase();
  let user = await User.findOne({ email }).select('+password');

  if (!user) {
    user = await User.create({ ...config.admin, email, role: 'admin' });
    console.log(`Admin created: ${email}`);
  } else if (user.role !== 'admin' || user.name !== config.admin.name) {
    if (process.env.NODE_ENV === 'production' && user.role !== 'admin') {
      throw new Error('Choose an administrator email that is not registered to a standard user.');
    }
    user.name = config.admin.name;
    user.role = 'admin';
    await user.save();
    console.log(`Existing account promoted to admin: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  return user;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    assertProductionConfig({ seed: true });
    await connectDatabase();
    await seedAdmin();
  } catch (error) {
    console.error('Admin seeding failed.', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
