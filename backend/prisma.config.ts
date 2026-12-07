import { defineConfig } from 'prisma/config';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  schema: 'prisma/schema.prisma',

  migrations: {
    seed: 'tsx prisma/seed.ts',
  },

  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL,
  },
});
