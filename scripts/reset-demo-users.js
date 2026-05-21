const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const { hashSync } = require('bcryptjs');

// Load environment variables from .env.local manually
const envFile = fs.readFileSync('.env.local', 'utf8');
envFile.split('\n').forEach(line => {
  const [key, ...value] = line.split('=');
  if (key && value) {
    process.env[key.trim()] = value.join('=').trim().replace(/^['"]|['"]$/g, '');
  }
});

const sql = neon(process.env.DATABASE_URL);

async function resetDemoUsers() {
  console.log('🔄 Resetting demo users...');

  try {
    // Hash the password 'demo123'
    const demoPassword = hashSync('demo123', 10);
    console.log('🔑 Generated password hash for "demo123"');
    console.log('   Hash:', demoPassword);

    const users = [
      { name: 'Admin User', email: 'admin@nextgenschool.com', role: 'admin', class: null },
      { name: 'Demo Teacher', email: 'teacher@nextgenschool.com', role: 'teacher', class: null },
      { name: 'Demo Student', email: 'student@nextgenschool.com', role: 'student', class: 8 }
    ];

    console.log('\n👤 Updating demo users...');
    for (const user of users) {
      // Delete existing user
      await sql`DELETE FROM users WHERE email = ${user.email}`;
      
      // Insert fresh user with new password hash
      await sql`
        INSERT INTO users (name, email, password_hash, role, is_approved, class)
        VALUES (${user.name}, ${user.email}, ${demoPassword}, ${user.role}, true, ${user.class})
      `;
      
      console.log(`   ✅ ${user.role.padEnd(10)} - ${user.email}`);
    }

    console.log('\n✅ Demo users reset successfully!');
    console.log('\n📝 Login credentials:');
    console.log('   Email: admin@nextgenschool.com    | Password: demo123');
    console.log('   Email: teacher@nextgenschool.com  | Password: demo123');
    console.log('   Email: student@nextgenschool.com  | Password: demo123');
    
  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  }
}

resetDemoUsers();
