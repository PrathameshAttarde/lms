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

async function testTeacherDashboard() {
  console.log('👨‍🏫 Testing Teacher Dashboard Queries\n');
  console.log('='.repeat(60));

  try {
    const teacherEmail = 'teacher@nextgenschool.com';
    
    // Get teacher ID
    const [teacher] = await sql`SELECT id FROM users WHERE email = ${teacherEmail}`;
    if (!teacher) {
      console.log('❌ Teacher not found');
      return;
    }
    
    const teacherId = teacher.id;
    console.log(`✅ Found teacher ID: ${teacherId}\n`);

    // Test each query
    console.log('📊 Testing Dashboard Queries:');
    console.log('-'.repeat(60));

    // Total courses
    try {
      const coursesResult = await sql`
        SELECT COUNT(*) as count
        FROM courses c
        JOIN users u ON c.teacher_id = u.id
        WHERE u.email = ${teacherEmail}
      `;
      console.log(`✅ Total courses: ${coursesResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Total courses query failed: ${error.message}`);
    }

    // Total students
    try {
      const studentsResult = await sql`
        SELECT COUNT(DISTINCT e.user_id) as count 
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        JOIN users u ON c.teacher_id = u.id
        WHERE u.email = ${teacherEmail}
      `;
      console.log(`✅ Total students: ${studentsResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Total students query failed: ${error.message}`);
    }

    // Total quizzes
    try {
      const quizzesResult = await sql`
        SELECT COUNT(*) as count 
        FROM quizzes q
        JOIN courses c ON q.course_id = c.id
        JOIN users u ON c.teacher_id = u.id
        WHERE u.email = ${teacherEmail}
      `;
      console.log(`✅ Total quizzes: ${quizzesResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Total quizzes query failed: ${error.message}`);
    }

    // Pending submissions
    try {
      const pendingResult = await sql`
        SELECT COUNT(*) as count 
        FROM assignment_submissions s
        JOIN assignments a ON s.assignment_id = a.id
        JOIN courses c ON a.course_id = c.id
        JOIN users u ON c.teacher_id = u.id
        WHERE u.email = ${teacherEmail}
          AND s.grade IS NULL
      `;
      console.log(`✅ Pending submissions: ${pendingResult[0]?.count || 0}`);
    } catch (error) {
      console.log(`❌ Pending submissions query failed: ${error.message}`);
    }

    // Recent courses
    try {
      const recentCourses = await sql`
        SELECT 
          c.id, 
          c.title, 
          c.status,
          c.class,
          (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id AND status = 'approved') as enrolled_count
        FROM courses c
        JOIN users u ON c.teacher_id = u.id
        WHERE u.email = ${teacherEmail}
        ORDER BY c.created_at DESC
      `;
      console.log(`✅ Recent courses: ${recentCourses.length} courses found`);
      if (recentCourses.length > 0) {
        console.log(`   First course: "${recentCourses[0].title}" (${recentCourses[0].enrolled_count} students)`);
      }
    } catch (error) {
      console.log(`❌ Recent courses query failed: ${error.message}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Teacher dashboard queries tested!');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testTeacherDashboard();
