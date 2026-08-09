import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;

// Create a connection pool using the pg driver with SSL enabled for cloud hosting
const pool = new Pool({
  connectionString,
  ssl: {
    rejectUnauthorized: false, // Required for Render and Supabase PostgreSQL hosting
  },
});

// Create the PrismaPg adapter instance
const adapter = new PrismaPg(pool);

const globalForPrisma = global as unknown as { prisma: PrismaClient };

// Instantiate PrismaClient with the adapter
export const prisma = globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
