const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const { compareSync } = require('bcryptjs');

// Load environment variables from .env.local manually
const envFile = fs.readFileSync('.env.local', 'utf8');
envFile.split('\n').forEach(line => {
  const [key, ...value] = line.split('=');
  if (key && value) {
    process.env[key.trim()] = value.join('=').trim().replace(/^['"]|['"]$/g, '');
  }
});

const sql = neon(process.env.DATABASE_URL);

async function testLogin() {
  console.log('🧪 Testing Login for All Demo Users\n');
  console.log('=' .repeat(60));

  const testUsers = [
    { email: 'admin@nextgenschool.com', role: 'admin', password: 'demo123' },
    { email: 'teacher@nextgenschool.com', role: 'teacher', password: 'demo123' },
    { email: 'student@nextgenschool.com', role: 'student', password: 'demo123' }
  ];

  let allPassed = true;

  for (const testUser of testUsers) {
    console.log(`\n📧 Testing: ${testUser.email}`);
    console.log('-'.repeat(60));

    try {
      // Query user from database
      const users = await sql`
        SELECT id, email, name, password_hash, role, is_approved
        FROM users
        WHERE email = ${testUser.email}
      `;

      if (users.length === 0) {
        console.log('❌ FAIL: User not found in database');
        console.log('   Action: Run "node scripts/reset-demo-users.js"');
        allPassed = false;
        continue;
      }

      const user = users[0];
      console.log(`✅ User found: ${user.name}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Approved: ${user.is_approved}`);

      // Test password
      const passwordValid = compareSync(testUser.password, user.password_hash);
      
      if (passwordValid) {
        console.log(`✅ Password valid: "${testUser.password}" ✓`);
      } else {
        console.log(`❌ FAIL: Password invalid`);
        console.log(`   Expected: "${testUser.password}"`);
        console.log(`   Hash in DB: ${user.password_hash.substring(0, 30)}...`);
        console.log('   Action: Run "node scripts/reset-demo-users.js"');
        allPassed = false;
        continue;
      }

      // Check approval status
      if (testUser.role !== 'admin' && testUser.role !== 'student') {
        if (!user.is_approved) {
          console.log('⚠️  WARNING: User not approved (will be blocked from login)');
          allPassed = false;
        }
      }

      console.log('✅ ALL CHECKS PASSED - Login should work!');

    } catch (error) {
      console.log('❌ ERROR:', error.message);
      allPassed = false;
    }
  }

  console.log('\n' + '='.repeat(60));
  if (allPassed) {
    console.log('✅ ALL TESTS PASSED! You can login with:');
    console.log('\n   Admin:   admin@nextgenschool.com / demo123');
    console.log('   Teacher: teacher@nextgenschool.com / demo123');
    console.log('   Student: student@nextgenschool.com / demo123');
    console.log('\n🚀 Try logging in now!');
  } else {
    console.log('❌ SOME TESTS FAILED');
    console.log('\n🔧 Fix by running:');
    console.log('   node scripts/reset-demo-users.js');
    console.log('   node scripts/seed-pg.js');
  }
  console.log('='.repeat(60) + '\n');
}

testLogin();
