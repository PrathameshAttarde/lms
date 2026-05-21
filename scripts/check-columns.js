const { neon } = require('@neondatabase/serverless');
const fs = require('fs');

// Load environment variables from .env.local manually
const envFile = fs.readFileSync('.env.local', 'utf8');
envFile.split('\n').forEach(line => {
  const [key, ...value] = line.split('=');
  if (key && value) {
    process.env[key.trim()] = value.join('=').trim().replace(/^['"]|['"]$/g, '');
  }
});

const sql = neon(process.env.DATABASE_URL);

async function checkColumns() {
  console.log('📋 Checking assignment_submissions columns\n');
  
  try {
    const columns = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'assignment_submissions'
      ORDER BY ordinal_position
    `;
    
    console.log('Columns in assignment_submissions:');
    columns.forEach(c => {
      console.log(`   - ${c.column_name.padEnd(20)} ${c.data_type.padEnd(20)} ${c.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}`);
    });
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkColumns();
