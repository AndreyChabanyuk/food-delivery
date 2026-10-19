import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const email = process.argv[2]?.trim().toLowerCase();
async function main() {
  if (!email || !email.includes('@')) {
    console.error('Usage: npm run admin:promote -- account@example.com');
    process.exitCode = 1;
    return;
  }
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
  try {
    const account = await prisma.user.findUnique({
      where: { email },
      select: { id: true, emailVerified: true },
    });
    if (!account || !account.emailVerified)
      throw new Error('Verified account with this email was not found.');
    await prisma.user.update({
      where: { id: account.id },
      data: { role: Role.ADMIN },
    });
    console.log(`Administrator access enabled for ${email}.`);
  } catch (error) {
    console.error(
      error instanceof Error
        ? error.message
        : 'Could not assign administrator role.',
    );
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

void main();
