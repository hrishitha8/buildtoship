import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  console.log('🌾 Supabase PostgreSQL Migration Runner');
  console.log('----------------------------------------');

  const migrationFilePath = path.resolve(__dirname, '../../supabase/migrations/001_initial_schema.sql');
  if (!fs.existsSync(migrationFilePath)) {
    console.error(`❌ Migration file not found at: ${migrationFilePath}`);
    process.exit(1);
  }

  const sqlContent = fs.readFileSync(migrationFilePath, 'utf8');

  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.SUPABASE_DB_URL;
  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (connectionString) {
    console.log('🔌 Connecting directly to PostgreSQL database via connection string...');
    const client = new pg.Client({
      connectionString,
      ssl: { rejectUnauthorized: false }
    });

    try {
      await client.connect();
      console.log('⚡ Connected successfully. Executing SQL migration 001_initial_schema.sql...');
      await client.query(sqlContent);
      console.log('✅ Migration executed successfully! Tables, triggers, indexes, RLS policies, and seed data applied.');
    } catch (err) {
      console.error('❌ Migration execution error:', err.message);
    } finally {
      await client.end();
    }
  } else if (supabaseUrl && serviceRoleKey) {
    console.log('⚙️ Supabase URL and Service Role Key detected.');
    console.log(`Supabase Endpoint: ${supabaseUrl}`);
    console.log('\n📌 NOTE: To apply migrations directly via Node.js script:');
    console.log('1. Add your PostgreSQL Connection String to .env as DATABASE_URL:');
    console.log('   DATABASE_URL=postgres://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres');
    console.log('2. Or paste the contents of /supabase/migrations/001_initial_schema.sql into your Supabase Dashboard SQL Editor at https://app.supabase.com');
  } else {
    console.warn('⚠️ No database connection string or Supabase credentials found in environment variables.');
    console.log('Please copy .env.example to .env and set DATABASE_URL or SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY.');
  }
}

runMigration().catch(err => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});
