import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { AdminRepository } from '../db/repositories/adminRepository';

const main = async (): Promise<void> => {
  const email = (process.argv[2] ?? process.env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const password = process.argv[3] ?? process.env.ADMIN_PASSWORD ?? '';

  if (!email || !password) {
    console.error(
      'Usage: npm run admin:set-password -- <email> <password>\n' +
        '   or: ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run admin:set-password',
    );
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('Password must be at least 10 characters.');
    process.exit(1);
  }
  if (!process.env.TABLE_NAME) {
    console.error('TABLE_NAME is not set. Copy backend/.env.example to backend/.env first.');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await AdminRepository.upsertPassword(email, passwordHash);
  console.log(`Admin password set for ${email} in ${process.env.TABLE_NAME}.`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
