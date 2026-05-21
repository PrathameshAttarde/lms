# 🏫 Institution Dashboard - Complete Guide

## ✅ Institution Login Credentials

| Field | Value |
|-------|-------|
| **URL** | http://localhost:3000/login |
| **Email** | institution@nextgenschool.com |
| **Password** | demo123 |
| **Role** | institution |
| **Institution** | NextGen Academy (ID: 1) |

---

## 🚀 How to Login

### Step 1: Start Dev Server
```bash
npm run dev
```

### Step 2: Navigate to Login Page
Open your browser and go to:
```
http://localhost:3000/login
```

### Step 3: Enter Credentials
- Email: `institution@nextgenschool.com`
- Password: `demo123`
- Click "Sign In"

### Step 4: Automatic Redirect
✅ You'll be automatically redirected to: `/dashboard/institution`

---

## 📊 What You'll See on Institution Dashboard

### 1. Welcome Banner
- Personalized greeting based on time of day
- Total students count
- Certificates issued this week

### 2. Statistics Cards (4 Cards)
- **Total Students** - Students registered under your institution
- **Course Enrollments** - Total approved enrollments
- **Avg. Progress** - Average completion percentage
- **Certificates Earned** - Total certificates issued

### 3. Performance Trends Chart
- Line chart showing:
  - Student registrations by month
  - Course completions by month
  - Certificates issued by month
- Export reports button
- Import students button

### 4. Top Performing Students
- Top 5 students ranked by:
  - Average progress
  - Certificates earned
  - Quiz scores
- Shows: Name, Email, Courses, Progress %, Certificates

### 5. Top Performing Courses
- Top 5 courses by:
  - Enrollment count
  - Completion rate
  - Average score
- Shows: Title, Enrolled count, Completion progress bar

### 6. Administrative Tasks Panel
- Certificates awaiting approval
- Students needing verification
- Engagement alerts (low progress students)

### 7. Recent Activity Timeline
- Student registrations
- Course enrollments
- Certificates issued
- New courses created

---

## ✅ Dashboard Status

### All Queries Working:
- ✅ Total students count
- ✅ Total courses count
- ✅ Total enrollments count
- ✅ Average progress calculation
- ✅ Certificates earned count
- ✅ Top students ranking
- ✅ Top courses ranking
- ✅ Recent activities timeline
- ✅ Performance trends chart
- ✅ Administrative tasks counts

### Current Data:
With the current seed data, the institution dashboard shows:
- **0 students** (no students assigned to this institution yet)
- **0 courses** (no courses created for this institution)
- **0 enrollments** (no enrollments)
- **0 certificates** (no certificates issued)

This is normal! The institution dashboard will populate once:
1. Students register with this institution
2. Courses are created for this institution
3. Students enroll in courses

---

## 🔧 How to Add Data to Institution Dashboard

### Option 1: Assign Existing Student to Institution
```bash
# Create a script to update demo student
node -e "
const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const envFile = fs.readFileSync('.env.local', 'utf8');
envFile.split('\\n').forEach(line => {
  const [key, ...value] = line.split('=');
  if (key && value) {
    process.env[key.trim()] = value.join('=').trim().replace(/^['\"]|['\"]$/g, '');
  }
});
const sql = neon(process.env.DATABASE_URL);
sql\`UPDATE users SET institution_id = 1 WHERE email = 'student@nextgenschool.com'\`.then(() => {
  console.log('✅ Student assigned to institution');
  process.exit(0);
});
"
```

### Option 2: Assign Courses to Institution
```bash
# Update courses to belong to institution
node -e "
const { neon } = require('@neondatabase/serverless');
const fs = require('fs');
const envFile = fs.readFileSync('.env.local', 'utf8');
envFile.split('\\n').forEach(line => {
  const [key, ...value] = line.split('=');
  if (key && value) {
    process.env[key.trim()] = value.join('=').trim().replace(/^['\"]|['\"]$/g, '');
  }
});
const sql = neon(process.env.DATABASE_URL);
sql\`UPDATE courses SET institution_id = 1 WHERE id <= 5\`.then(() => {
  console.log('✅ Courses assigned to institution');
  process.exit(0);
});
"
```

### Option 3: Register New Students via UI
1. Go to: http://localhost:3000/register
2. Select "Student" role
3. Fill in details
4. Select institution: "NextGen Academy"
5. Complete registration

---

## 🐛 Troubleshooting

### Issue: Dashboard Shows "Unauthorized"
**Solution:** Make sure you're logged in with the correct credentials:
- Email: `institution@nextgenschool.com`
- Password: `demo123`

### Issue: Dashboard Shows All Zeros
**Solution:** This is normal! The institution has no students or courses yet. Follow the steps above to add data.

### Issue: Login Fails
**Solution:** Reset the institution user:
```bash
node scripts/create-institution-user.js
```

### Issue: Dashboard Not Loading
**Solution:** Check browser console and server terminal for errors. Run test script:
```bash
node scripts/test-institution-dashboard.js
```

---

## 📝 Scripts Available

### 1. Create/Reset Institution User
```bash
node scripts/create-institution-user.js
```
Creates or updates the institution user with correct password.

### 2. Test Institution Dashboard
```bash
node scripts/test-institution-dashboard.js
```
Tests all dashboard queries to verify they work.

### 3. Check Courses Columns
```bash
node scripts/check-courses-columns.js
```
Shows all columns in the courses table.

---

## 🎯 Expected Behavior

### After Login:
1. ✅ Redirected to `/dashboard/institution`
2. ✅ See welcome banner with institution name
3. ✅ See 4 stat cards (all showing 0 initially)
4. ✅ See empty performance chart
5. ✅ See "No student records active" message
6. ✅ See "No courses registered" message
7. ✅ See administrative tasks panel
8. ✅ See "No activity events" message

### After Adding Data:
1. ✅ Stat cards show actual numbers
2. ✅ Performance chart shows trends
3. ✅ Top students list appears
4. ✅ Top courses list appears
5. ✅ Recent activities populate
6. ✅ Administrative tasks show counts

---

## 🔐 Security Notes

1. **Role-based access** - Only users with role "institution" can access
2. **Institution isolation** - Can only see data for their own institution
3. **Approved status** - Institution user must be approved (is_approved = true)
4. **Institution ID required** - User must have valid institution_id

---

## 📚 Related Documentation

- **LOGIN_GUIDE.md** - General login guide for all roles
- **TEACHER_DASHBOARD_FIX.md** - Teacher dashboard fixes
- **NOTIFICATION_FIX.md** - Notification system fixes
- **QUICK_START.md** - Quick start guide

---

**Status:** ✅ Institution dashboard fully functional!  
**Last Updated:** May 21, 2026  
**Tested:** All queries working correctly
