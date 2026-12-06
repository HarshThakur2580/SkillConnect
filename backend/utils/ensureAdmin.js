const User = require('../models/User');

let adminSynced = false;

/**
 * Ensures the administrator account configured via ADMIN_EMAIL / ADMIN_PASSWORD
 * in .env exists in MongoDB with role: 'admin' and an up-to-date password.
 * Runs once per process/cold start.
 */
const ensureAdminUser = async () => {
  if (adminSynced) return;

  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  const name = (process.env.ADMIN_NAME || 'Admin User').trim();

  if (!email || !password) {
    adminSynced = true;
    return;
  }

  try {
    const existing = await User.findOne({ email }).select('+password');

    if (!existing) {
      await User.create({
        name,
        email,
        password,
        college: 'SkillConnect Platform',
        course: 'Administration',
        branch: 'Operations',
        year: 'Staff',
        bio: 'Platform administrator overseeing student safety, moderation, and community guidelines.',
        role: 'admin',
        status: 'active',
        skills: [{ name: 'Platform Operations', proficiency: 'Advanced' }],
        interests: ['EdTech', 'Community'],
      });
      console.log(`Admin account created from .env: ${email}`);
    } else {
      let changed = false;
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        changed = true;
      }
      if (existing.status !== 'active') {
        existing.status = 'active';
        changed = true;
      }
      if (name && existing.name !== name) {
        existing.name = name;
        changed = true;
      }
      const samePassword = await existing.comparePassword(password);
      if (!samePassword) {
        existing.password = password;
        changed = true;
      }
      if (changed) {
        await existing.save();
        console.log(`Admin account synced from .env: ${email}`);
      }
    }

    adminSynced = true;
  } catch (error) {
    console.error('Failed to ensure admin user from .env:', error.message);
  }
};

module.exports = { ensureAdminUser };
