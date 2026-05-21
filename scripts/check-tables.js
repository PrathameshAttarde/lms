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

async function checkTables() {
  console.log('📊 Checking Database Tables\n');
  
  try {
    const tables = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;
    
    console.log('✅ Tables in database:');
    tables.forEach(t => console.log(`   - ${t.table_name}`));
    
    const expectedTables = [
      'users',
      'institutions',
      'courses',
      'modules',
      'module_progress',
      'enrollments',
      'quizzes',
      'quiz_questions',
      'quiz_submissions',
      'assignments',
      'submissions',
      'certificates'
    ];
    
    console.log('\n🔍 Checking for expected tables:');
    const tableNames = tables.map(t => t.table_name);
    
    for (const expected of expectedTables) {
      if (tableNames.includes(expected)) {
        console.log(`   ✅ ${expected}`);
      } else {
        console.log(`   ❌ ${expected} - MISSING!`);
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkTables();
