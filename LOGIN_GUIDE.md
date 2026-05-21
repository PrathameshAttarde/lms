# 🔐 Login Guide - NextGen School LMS

## ✅ Issues Fixed

### 1. Database Query Bug Fixed
**Problem:** `operator does not exist: text = integer`  
**Cause:** The SQL query builder in `lib/db.ts` was missing the `$` symbol in parameterized queries  
**Fix:** Changed `query += \`${i}\`` to `query += \`$${i}\`` 

### 2. Next.js Lockfile Warning
**Problem:** Multiple lockfiles detected warning  
**Cause:** You have both `pnpm-lock.yaml` in the project and `package-lock.json` in parent directory  
**Fix:** Updated `next.config.mjs` to explicitly set the project root  
**Recommendation:** Delete `C:\Users\attar\package-lock.json` if it's not needed

---

## 🎯 How to Login

### Demo Accounts Available

The system comes with 3 pre-seeded demo accounts:

| Role | Email | Password | Status |
|------|-------|----------|--------|
| **Admin** | `admin@nextgenschool.com` | `demo123` | ✅ Active |
| **Teacher** | `teacher@nextgenschool.com` | `demo123` | ✅ Approved |
| **Student** | `student@nextgenschool.com` | `demo123` | ✅ Active |

---

## 📝 First Time Setup

### Step 1: Reset Demo Users (IMPORTANT!)

If login is failing, reset the demo users with correct passwords:

```bash
node scripts/reset-demo-users.js
```

This will:
- ✅ Delete existing demo users
- ✅ Create fresh users with password: `demo123`
- ✅ Set all users as approved

Then seed the courses:

```bash
node scripts/seed-pg.js
```

**What this creates:**
- ✅ 3 demo users (admin, teacher, student)
- ✅ 18 courses (3 subjects × 6 grades: 4-9)
- ✅ 54 modules (3 per course)
- ✅ 18 quizzes (1 per course)
- ✅ Student enrollments in some courses

### Step 2: Start the Development Server

```bash
npm run dev
```

### Step 3: Login

#### For Admin:
1. Go to: `http://localhost:3000/admin-login`
2. Email: `admin@nextgenschool.com`
3. Password: `demo123`
4. You'll be redirected to: `/admin/dashboard`

#### For Teacher:
1. Go to: `http://localhost:3000/login`
2. Email: `teacher@nextgenschool.com`
3. Password: `demo123`
4. You'll be redirected to: `/dashboard/teacher`

#### For Student:
1. Go to: `http://localhost:3000/login`
2. Email: `student@nextgenschool.com`
3. Password: `demo123`
4. You'll be redirected to: `/dashboard/student`

---

## 🆕 Register New Users

### Student Registration
1. Go to: `http://localhost:3000/register`
2. Fill in the form
3. Verify email with OTP (check console logs for OTP)
4. Login immediately after registration

### Teacher Registration
1. Go to: `http://localhost:3000/register`
2. Select "Teacher" role
3. Fill in the form
4. Verify email with OTP
5. **Wait for admin approval** before you can login
6. Status: "Pending Approval"

### Institution Registration
1. Go to: `http://localhost:3000/register`
2. Select "Institution" role
3. Fill in institution details
4. Verify email with OTP
5. **Wait for admin approval** before you can login
6. Status: "Pending Approval"

---

## 🔧 Troubleshooting

### Issue: "Invalid Email or Password"

**This is the most common issue!**

**Solution: Reset demo users**
```bash
# Run this command to reset all demo users with correct passwords
node scripts/reset-demo-users.js

# Then reseed courses
node scripts/seed-pg.js
```

**Why this happens:**
- Users may have been created with different password hashes
- The `ON CONFLICT DO NOTHING` in seed script doesn't update existing users
- The reset script deletes and recreates users with fresh password hashes

**After running the reset:**
- Password for ALL demo accounts is: `demo123`
- All users are set to approved status
- You can login immediately

**Check 1: Database Connection**
```bash
# Verify DATABASE_URL is set in .env.local
cat .env.local | grep DATABASE_URL
```

**Check 2: Users Exist**
```bash
# Run this to check if users are seeded
node scripts/verify-auth.js
```

**Check 3: Password Hash**
The demo password `demo123` is hashed with bcrypt. If you changed it, make sure to use bcrypt to hash it:
```javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('your-password', 10);
console.log(hash);
```

### Issue: "Teacher/Institution Pending Approval"

Teachers and institutions need admin approval before they can access their dashboards.

**To approve as admin:**
1. Login as admin: `admin@nextgenschool.com` / `demo123`
2. Go to: `/admin/dashboard`
3. Navigate to "Pending Approvals"
4. Approve the teacher/institution

### Issue: Next.js Lockfile Warning

**Option 1: Delete Parent Lockfile (Recommended)**
```bash
# If you don't need the parent lockfile
rm C:\Users\attar\package-lock.json
```

**Option 2: Keep Both (Already Fixed)**
The `next.config.mjs` has been updated to explicitly set the project root, which should suppress the warning.

---

## 🗄️ Database Schema

### Users Table
```sql
- id (SERIAL PRIMARY KEY)
- name (VARCHAR)
- email (VARCHAR UNIQUE)
- password_hash (VARCHAR) -- bcrypt hashed
- role (VARCHAR) -- 'admin', 'teacher', 'student', 'institution'
- is_approved (BOOLEAN) -- false for teachers/institutions until approved
- institution_id (INTEGER) -- for institutional users
- class (INTEGER) -- for students
```

### Key Points:
- **Admin users:** Can login immediately, no approval needed
- **Students:** Can login immediately after registration
- **Teachers/Institutions:** Need admin approval (`is_approved = true`)

---

## 🚀 Quick Start Commands

```bash
# 1. Install dependencies (if not done)
npm install

# 2. Seed the database with demo data
node scripts/seed-pg.js

# 3. Start development server
npm run dev

# 4. Login as admin
# URL: http://localhost:3000/admin-login
# Email: admin@nextgenschool.com
# Password: demo123
```

---

## 📊 What's Available After Login

### Admin Dashboard
- View all users
- Approve/reject teachers and institutions
- Manage courses
- View platform statistics
- Access to all admin APIs

### Teacher Dashboard
- Create and manage courses
- Create quizzes and assignments
- View enrolled students
- Grade submissions
- View course analytics

### Student Dashboard
- Browse and enroll in courses
- Watch course modules
- Take quizzes
- Submit assignments
- View grades and certificates
- Track progress

---

## 🔐 Security Notes

1. **Demo passwords** are `demo123` - Change these in production!
2. **Admin route** is separate: `/admin-login` (not `/login`)
3. **Role-based access** is enforced by middleware
4. **Approval system** prevents unauthorized teacher/institution access
5. **Password hashing** uses bcrypt with 10 rounds

---

## 📞 Need Help?

If you're still having issues:

1. Check the browser console for errors
2. Check the terminal/server logs
3. Verify `.env.local` has correct `DATABASE_URL`
4. Ensure database tables are created (run migrations)
5. Ensure demo users are seeded

---

**Last Updated:** May 21, 2026  
**Status:** ✅ All issues fixed, ready to use!
