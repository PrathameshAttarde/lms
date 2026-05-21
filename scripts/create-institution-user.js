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

async function createInstitutionUser() {
  console.log('🏫 Creating Institution User\n');
  console.log('='.repeat(60));

  try {
    // Check if institution exists
    const institutions = await sql`SELECT id, name FROM institutions LIMIT 1`;
    
    let institutionId;
    if (institutions.length === 0) {
      console.log('📝 Creating demo institution...');
      const [newInst] = await sql`
        INSERT INTO institutions (name, email, status)
        VALUES ('Demo High School', 'institution@nextgenschool.com', 'approved')
        RETURNING id, name
      `;
      institutionId = newInst.id;
      console.log(`✅ Created institution: ${newInst.name} (ID: ${institutionId})`);
    } else {
      institutionId = institutions[0].id;
      console.log(`✅ Found existing institution: ${institutions[0].name} (ID: ${institutionId})`);
    }

    // Check if institution user exists
    const existingUsers = await sql`
      SELECT id, email, role, is_approved, institution_id 
      FROM users 
      WHERE role = 'institution'
    `;

    if (existingUsers.length > 0) {
      console.log('\n👤 Existing institution users:');
      existingUsers.forEach(u => {
        console.log(`   - ${u.email} (ID: ${u.id}, Institution: ${u.institution_id}, Approved: ${u.is_approved})`);
      });
      
      // Update the first one
      const demoPassword = hashSync('demo123', 10);
      await sql`
        UPDATE users 
        SET password_hash = ${demoPassword}, 
            is_approved = true,
            institution_id = ${institutionId}
        WHERE id = ${existingUsers[0].id}
      `;
      console.log(`\n✅ Updated user: ${existingUsers[0].email}`);
      console.log(`   Password reset to: demo123`);
      console.log(`   Approved: true`);
      console.log(`   Institution ID: ${institutionId}`);
    } else {
      // Create new institution user
      console.log('\n📝 Creating new institution user...');
      const demoPassword = hashSync('demo123', 10);
      
      const [newUser] = await sql`
        INSERT INTO users (name, email, password_hash, role, is_approved, institution_id)
        VALUES ('Demo Institution Admin', 'institution@nextgenschool.com', ${demoPassword}, 'institution', true, ${institutionId})
        RETURNING id, email
      `;
      
      console.log(`✅ Created user: ${newUser.email} (ID: ${newUser.id})`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Institution user ready!');
    console.log('\n📝 Login Credentials:');
    console.log('   URL: http://localhost:3000/login');
    console.log('   Email: institution@nextgenschool.com');
    console.log('   Password: demo123');
    console.log('   Role: institution');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

createInstitutionUser();
