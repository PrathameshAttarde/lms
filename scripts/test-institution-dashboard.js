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

async function testInstitutionDashboard() {
  console.log('🏫 Testing Institution Dashboard Queries\n');
  console.log('='.repeat(60));

  try {
    // Get institution user
    const [instUser] = await sql`
      SELECT id, institution_id FROM users 
      WHERE email = 'institution@nextgenschool.com'
    `;
    
    if (!instUser) {
      console.log('❌ Institution user not found');
      return;
    }
    
    const institutionId = instUser.institution_id;
    console.log(`✅ Found institution user ID: ${instUser.id}`);
    console.log(`✅ Institution ID: ${institutionId}\n`);

    // Test each query
    console.log('📊 Testing Dashboard Queries:');
    console.log('-'.repeat(60));

    // Total students
    try {
      const studentsResult = await sql`
        SELECT COUNT(*) as count FROM users 
        WHERE institution_id = ${institutionId} AND role = 'student'
      `;
      console.log(`✅ Total students: ${studentsResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Total students query failed: ${error.message}`);
    }

    // Total courses
    try {
      const coursesResult = await sql`
        SELECT COUNT(*) as count FROM courses WHERE institution_id = ${institutionId}
      `;
      console.log(`✅ Total courses: ${coursesResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Total courses query failed: ${error.message}`);
    }

    // Total enrollments
    try {
      const enrollmentsResult = await sql`
        SELECT COUNT(*) as count FROM enrollments e
        JOIN users u ON e.user_id = u.id
        WHERE u.institution_id = ${institutionId} AND e.status = 'approved'
      `;
      console.log(`✅ Total enrollments: ${enrollmentsResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Total enrollments query failed: ${error.message}`);
    }

    // Average progress
    try {
      const progressResult = await sql`
        SELECT COALESCE(AVG(e.progress), 0) as avg_progress 
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        WHERE u.institution_id = ${institutionId} AND e.status = 'approved'
      `;
      console.log(`✅ Average progress: ${Math.round(parseFloat(progressResult[0]?.avg_progress || "0"))}%`);
    } catch (error) {
      console.log(`❌ Average progress query failed: ${error.message}`);
    }

    // Certificates
    try {
      const certificatesResult = await sql`
        SELECT COUNT(*) as count FROM certificates c
        JOIN users u ON c.user_id = u.id
        WHERE u.institution_id = ${institutionId}
      `;
      console.log(`✅ Certificates earned: ${certificatesResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Certificates query failed: ${error.message}`);
    }

    // Top students
    try {
      const topStudents = await sql`
        SELECT 
          u.id, 
          u.name, 
          u.email,
          (SELECT COUNT(*) FROM enrollments WHERE user_id = u.id AND status = 'approved') as courses_enrolled,
          (SELECT COUNT(*) FROM certificates WHERE user_id = u.id) as certificates,
          COALESCE((SELECT AVG(progress) FROM enrollments WHERE user_id = u.id AND status = 'approved'), 0) as avg_progress
        FROM users u
        WHERE u.institution_id = ${institutionId} AND u.role = 'student'
        GROUP BY u.id, u.name, u.email
        ORDER BY avg_progress DESC
        LIMIT 5
      `;
      console.log(`✅ Top students: ${topStudents.length} students found`);
    } catch (error) {
      console.log(`❌ Top students query failed: ${error.message}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Institution dashboard queries tested!');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testInstitutionDashboard();
