import postgres from 'postgres';

async function testConnection() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL environment variable is not set');
    console.error('\n💡 Make sure .env.local exists and contains:');
    console.error('DATABASE_URL=postgresql://user:password@host:port/database');
    return false;
  }
  
  console.log('🔍 Testing database connection...');
  console.log('Connection string:', databaseUrl.substring(0, 30) + '...');
  
  try {
    const client = postgres(databaseUrl, {
      max: 1,
      connect_timeout: 10,
    });
    
    // Try to query the database
    const result = await client`SELECT 1 as test, version() as pg_version`;
    console.log('\n✅ Database connection successful!');
    console.log('PostgreSQL version:', result[0].pg_version);
    
    await client.end();
    return true;
  } catch (error: any) {
    console.error('\n❌ Database connection failed:');
    console.error('Error:', error.message);
    
    if (error.message.includes('timeout') || error.message.includes('CONNECT')) {
      console.error('\n💡 Connection timeout - check:');
      console.error('1. Database is running (if local)');
      console.error('2. Connection string format is correct');
      console.error('3. Firewall/network allows connection');
      console.error('4. For Supabase: Use Transaction Pooler URL (port 6543)');
      console.error('\nSupabase Transaction Pooler format:');
      console.error('postgresql://postgres.[PROJECT-REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres');
    } else if (error.message.includes('password') || error.message.includes('authentication')) {
      console.error('\n💡 Authentication failed - check:');
      console.error('1. Username and password are correct');
      console.error('2. Database user has proper permissions');
      console.error('3. For Supabase: Reset password if needed');
    } else if (error.message.includes('database')) {
      console.error('\n💡 Database not found - check:');
      console.error('1. Database name is correct');
      console.error('2. Database exists');
    }
    
    return false;
  }
}

// Load .env.local if it exists
try {
  require('dotenv').config({ path: '.env.local' });
} catch (e) {
  // dotenv not needed if env vars are already set
}

testConnection().then(success => {
  process.exit(success ? 0 : 1);
});

