import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function checkTables() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL not set');
    return;
  }
  
  try {
    const client = postgres(databaseUrl, { max: 1 });
    
    // Check if tables exist
    const tables = await client`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;
    
    console.log('\n📊 Database Tables:');
    if (tables.length === 0) {
      console.log('  ⚠️  No tables found - you need to run migrations!');
      console.log('\n💡 Run: npx drizzle-kit push');
    } else {
      tables.forEach((table: any) => {
        console.log(`  ✅ ${table.table_name}`);
      });
    }
    
    // Check for required tables
    const requiredTables = ['wards', 'work_orders', 'contractors'];
    const existingTableNames = tables.map((t: any) => t.table_name);
    
    console.log('\n📋 Required Tables Status:');
    requiredTables.forEach(table => {
      if (existingTableNames.includes(table)) {
        console.log(`  ✅ ${table}`);
      } else {
        console.log(`  ❌ ${table} - missing`);
      }
    });
    
    await client.end();
  } catch (error: any) {
    console.error('Error checking tables:', error.message);
  }
}

checkTables();

