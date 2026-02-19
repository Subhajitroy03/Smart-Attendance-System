# Smart Attendance Monitoring

A full-featured, admin-controlled attendance monitoring web application built with **Next.js 14**, **TypeScript**, **MongoDB**, and **CSS Modules**. Features a polished dark-themed UI with a sophisticated design system.

---

## ✨ Features

### 🔐 Authentication
- Admin-only login with secure bcrypt password hashing
- JWT sessions via NextAuth.js
- Protected routes with server-side session checks

### 👨‍🎓 Student Management
- Full CRUD operations (add, view, edit, delete)
- Verification workflow (mark as verified/unverified)
- Fields: photo, name, year, semester, department, university roll, class roll, registration number
- Search and filter by department/semester

### 👨‍🏫 Teacher Management
- Card-based UI for teacher records
- Fields: photo, employee ID, department, joining year, email, abbreviation
- Verification workflow

### 📚 Subject Management
- Create and manage subjects with department, semester, code, name, teacher assignment
- Filter by department and semester

### 🗓️ Timetable Builder
- Visual drag-click timetable grid (Mon–Sat × 7 time slots)
- Interactive edit mode — click slot → pick subject
- Color-coded subjects per teacher
- Save and update routines per class

### ✅ Attendance Marking
- Daily attendance marking per subject per class
- Present (P) / Late (L) / Absent (A) per student
- One-click "Mark All" options
- Save and edit existing records

### 🔔 Notifications
- Admin sends announcements to teachers
- Track read rates per notification
- Filter by department

### 💬 Chat System
- One-to-one Teacher ↔ Admin messaging
- Unread message badges
- Real-time feel with message bubbles

### 📊 Reports & Analytics
- Department-wise attendance bar charts
- Student attendance distribution pie chart
- Low attendance alerts (<75%)
- Per-student report table with mini bar indicators
- CSV export functionality

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | CSS Modules with custom design system |
| Database | MongoDB via Mongoose |
| Auth | NextAuth.js (JWT strategy) |
| Charts | Recharts |
| Notifications | react-hot-toast |
| Font | Playfair Display + DM Sans + DM Mono |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
git clone <repo-url>
cd attendance-app
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
MONGODB_URI=mongodb://localhost:27017/attendance_db
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-change-in-production
JWT_SECRET=your-jwt-secret-key
ADMIN_USERNAME=admin
ADMIN_EMAIL=admin@school.edu
ADMIN_PASSWORD=Admin@123456
```

### 3. Seed Admin User

```bash
npx tsx scripts/seed.ts
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and log in with your admin credentials.

---

## 📁 Project Structure

```
attendance-app/
├── app/
│   ├── page.tsx                  # Login page
│   ├── dashboard/                # Main dashboard
│   ├── students/                 # Student management
│   ├── teachers/                 # Teacher management
│   ├── subjects/                 # Subject management
│   ├── routine/                  # Timetable builder
│   ├── attendance/               # Attendance marking
│   ├── notifications/            # Notifications
│   ├── chat/                     # Admin-teacher chat
│   ├── reports/                  # Analytics & reports
│   └── api/                      # API routes
│       ├── auth/[...nextauth]/
│       ├── students/
│       ├── teachers/
│       ├── subjects/
│       ├── attendance/
│       ├── notifications/
│       ├── chat/
│       ├── reports/
│       └── dashboard/stats/
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx           # Collapsible navigation sidebar
│   │   └── Sidebar.module.css
│   ├── ui/
│   │   ├── Modal.tsx             # Reusable modal
│   │   ├── Modal.module.css
│   │   ├── FormComponents.tsx    # Input, Select, Button, etc.
│   │   └── FormComponents.module.css
│   └── SessionProvider.tsx
├── lib/
│   ├── db.ts                     # MongoDB connection
│   └── auth.ts                   # bcrypt + JWT utilities
├── models/
│   ├── Admin.ts
│   ├── Student.ts
│   ├── Teacher.ts
│   ├── Subject.ts
│   ├── Routine.ts
│   ├── Attendance.ts
│   ├── Notification.ts
│   └── ChatMessage.ts
├── styles/
│   └── globals.css               # Design system & CSS variables
└── scripts/
    └── seed.ts                   # Admin user seeder
```

---

## 🎨 Design System

The UI uses a refined dark-mode design system:

| Token | Value |
|-------|-------|
| Background | `#0d0f14` (base), `#13161e` (surface), `#1a1e28` (elevated) |
| Accent | Gold `#f0b429`, Indigo `#6366f1`, Teal `#14b8a6` |
| Text | `#f0f2f8` (primary), `#8890a6` (secondary), `#545c72` (muted) |
| Font | Playfair Display (headings) + DM Sans (body) + DM Mono (code) |

---

## 🔒 Security

- Passwords hashed with bcrypt (cost factor 12)
- JWT tokens with 7-day expiry
- All API routes protected with server-side session checks
- Admin-only access system

---

## 📦 Deployment (Vercel)

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy

For MongoDB, use [MongoDB Atlas](https://www.mongodb.com/atlas) free tier.

---

## 🔮 Future Enhancements

- [ ] Real-time chat with WebSockets (Socket.io)
- [ ] Email notifications to teachers
- [ ] PDF report generation
- [ ] Mobile app (React Native)
- [ ] Biometric attendance integration
- [ ] Parent/guardian portal
- [ ] Multi-admin support with role hierarchy
