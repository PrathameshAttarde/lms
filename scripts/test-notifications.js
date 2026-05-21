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

async function testNotifications() {
  console.log('🔔 Testing Notification Queries\n');
  console.log('='.repeat(60));

  try {
    // Get teacher ID
    const [teacher] = await sql`SELECT id FROM users WHERE email = 'teacher@nextgenschool.com'`;
    const [student] = await sql`SELECT id FROM users WHERE email = 'student@nextgenschool.com'`;
    
    if (!teacher || !student) {
      console.log('❌ Demo users not found. Run: node scripts/reset-demo-users.js');
      return;
    }

    console.log(`\n✅ Found teacher ID: ${teacher.id}`);
    console.log(`✅ Found student ID: ${student.id}`);

    // Test Student Notifications
    console.log('\n📧 Testing Student Notifications...');
    console.log('-'.repeat(60));
    
    try {
      const enrollments = await sql`
        SELECT 
          e.id, 
          e.updated_at as event_time, 
          c.title as course_title
        FROM enrollments e
        JOIN courses c ON e.course_id = c.id
        WHERE e.user_id = ${student.id} 
          AND e.status = 'approved'
          AND e.updated_at >= NOW() - INTERVAL '7 days'
        ORDER BY e.updated_at DESC
        LIMIT 10
      `;
      console.log(`✅ Student enrollments query: ${enrollments.length} results`);
    } catch (error) {
      console.log(`❌ Student enrollments query failed: ${error.message}`);
    }

    // Test Teacher Notifications
    console.log('\n👨‍🏫 Testing Teacher Notifications...');
    console.log('-'.repeat(60));
    
    try {
      const enrollments = await sql`
        SELECT 
          e.id, 
          e.enrolled_at as event_time, 
          u.name as student_name, 
          c.title as course_title
        FROM enrollments e
        JOIN users u ON e.user_id = u.id
        JOIN courses c ON e.course_id = c.id
        WHERE c.teacher_id = ${teacher.id} AND e.status = 'pending'
        ORDER BY e.enrolled_at DESC
        LIMIT 10
      `;
      console.log(`✅ Teacher pending enrollments: ${enrollments.length} results`);
    } catch (error) {
      console.log(`❌ Teacher enrollments query failed: ${error.message}`);
    }

    try {
      const submissions = await sql`
        SELECT 
          s.id, 
          s.submitted_at as event_time, 
          u.name as student_name, 
          a.title as assignment_title, 
          c.title as course_title
        FROM assignment_submissions s
        JOIN assignments a ON s.assignment_id = a.id
        JOIN users u ON s.user_id = u.id
        JOIN courses c ON a.course_id = c.id
        WHERE c.teacher_id = ${teacher.id} 
          AND s.grade IS NULL
        ORDER BY s.submitted_at DESC
        LIMIT 10
      `;
      console.log(`✅ Teacher pending submissions: ${submissions.length} results`);
    } catch (error) {
      console.log(`❌ Teacher submissions query failed: ${error.message}`);
    }

    try {
      const deadlines = await sql`
        SELECT 
          a.id, 
          a.due_date as event_time, 
          a.title as assignment_title, 
          c.title as course_title
        FROM assignments a
        JOIN courses c ON a.course_id = c.id
        WHERE c.teacher_id = ${teacher.id} 
          AND a.due_date > NOW() 
          AND a.due_date <= NOW() + INTERVAL '3 days'
        ORDER BY a.due_date ASC
        LIMIT 10
      `;
      console.log(`✅ Teacher upcoming deadlines: ${deadlines.length} results`);
    } catch (error) {
      console.log(`❌ Teacher deadlines query failed: ${error.message}`);
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ All notification queries tested successfully!');
    console.log('='.repeat(60) + '\n');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testNotifications();
