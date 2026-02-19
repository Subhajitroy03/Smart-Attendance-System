'use client';
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import styles from './DashboardClient.module.css';

interface DashStats {
  totalStudents: number;
  totalTeachers: number;
  totalSubjects: number;
  avgAttendance: number;
  recentNotifications: number;
  lowAttendanceCount: number;
}

const mockAttendanceTrend = [
  { day: 'Mon', rate: 91 },
  { day: 'Tue', rate: 88 },
  { day: 'Wed', rate: 94 },
  { day: 'Thu', rate: 87 },
  { day: 'Fri', rate: 92 },
  { day: 'Sat', rate: 78 },
];

const mockDeptAttendance = [
  { dept: 'CSE', rate: 93 },
  { dept: 'ECE', rate: 89 },
  { dept: 'ME', rate: 85 },
  { dept: 'CE', rate: 91 },
  { dept: 'EE', rate: 87 },
];

const DEPT_COLORS = ['#f0b429', '#6366f1', '#14b8a6', '#f43f5e', '#10b981'];

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean; payload?: Array<{ value: number }>; label?: string;
}) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 8,
        padding: '8px 12px',
        fontSize: 12,
        color: 'var(--text-primary)',
      }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: 2 }}>{label}</p>
        <p style={{ fontWeight: 600, color: 'var(--accent-gold)' }}>{payload[0].value}%</p>
      </div>
    );
  }
  return null;
};

export default function DashboardClient({ adminName }: { adminName: string }) {
  const [stats, setStats] = useState<DashStats>({
    totalStudents: 0,
    totalTeachers: 0,
    totalSubjects: 0,
    avgAttendance: 0,
    recentNotifications: 0,
    lowAttendanceCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/dashboard/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        } else {
          // Demo values
          setStats({
            totalStudents: 2418,
            totalTeachers: 94,
            totalSubjects: 136,
            avgAttendance: 91.3,
            recentNotifications: 7,
            lowAttendanceCount: 58,
          });
        }
      } catch {
        setStats({
          totalStudents: 2418,
          totalTeachers: 94,
          totalSubjects: 136,
          avgAttendance: 91.3,
          recentNotifications: 7,
          lowAttendanceCount: 58,
        });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    {
      label: 'Total Students',
      value: loading ? '—' : stats.totalStudents.toLocaleString(),
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor">
          <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
        </svg>
      ),
      color: 'gold',
      change: '+24 this month',
      changePositive: true,
    },
    {
      label: 'Teachers',
      value: loading ? '—' : stats.totalTeachers,
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
        </svg>
      ),
      color: 'indigo',
      change: '+3 this month',
      changePositive: true,
    },
    {
      label: 'Avg Attendance',
      value: loading ? '—' : `${stats.avgAttendance}%`,
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      ),
      color: 'teal',
      change: '+2.1% vs last week',
      changePositive: true,
    },
    {
      label: 'Low Attendance',
      value: loading ? '—' : stats.lowAttendanceCount,
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      ),
      color: 'rose',
      change: 'Needs attention',
      changePositive: false,
    },
  ];

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <p className={styles.greeting}>Good {getTimeOfDay()}, {adminName} 👋</p>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.date}>{today}</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.actionBtn} onClick={() => window.location.href = '/attendance'}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
            </svg>
            Mark Attendance
          </button>
          <button className={styles.actionBtnSecondary} onClick={() => window.location.href = '/notifications'}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
              <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
            Send Notice
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className={styles.statsGrid}>
        {statCards.map((card) => (
          <div key={card.label} className={`${styles.statCard} ${styles[`statCard_${card.color}`]}`}>
            <div className={styles.statCardIcon}>
              {card.icon}
            </div>
            <div className={styles.statCardBody}>
              <span className={styles.statCardLabel}>{card.label}</span>
              <span className={styles.statCardValue}>{card.value}</span>
              <span className={`${styles.statCardChange} ${card.changePositive ? styles.positive : styles.negative}`}>
                {card.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className={styles.chartsRow}>
        {/* Attendance Trend */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h3 className={styles.chartTitle}>Attendance Trend</h3>
              <p className={styles.chartSubtitle}>This week's daily average</p>
            </div>
            <span className="badge badge-success">↑ 2.1%</span>
          </div>
          <div className={styles.chartBody}>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={mockAttendanceTrend} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <defs>
                  <linearGradient id="attendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f0b429" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#f0b429" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="day" tick={{ fill: '#545c72', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[70, 100]} tick={{ fill: '#545c72', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="rate"
                  stroke="#f0b429"
                  strokeWidth={2}
                  fill="url(#attendGrad)"
                  dot={{ fill: '#f0b429', strokeWidth: 0, r: 3 }}
                  activeDot={{ r: 5, fill: '#f0b429' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dept Attendance */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <div>
              <h3 className={styles.chartTitle}>By Department</h3>
              <p className={styles.chartSubtitle}>Attendance comparison</p>
            </div>
          </div>
          <div className={styles.chartBody}>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={mockDeptAttendance} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="dept" tick={{ fill: '#545c72', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[75, 100]} tick={{ fill: '#545c72', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
                  {mockDeptAttendance.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={DEPT_COLORS[index % DEPT_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick Actions & Activity */}
      <div className={styles.bottomRow}>
        {/* Quick Actions */}
        <div className={styles.quickActionsCard}>
          <h3 className={styles.sectionTitle}>Quick Actions</h3>
          <div className={styles.quickActions}>
            {[
              { label: 'Add Student', href: '/students', icon: '👨‍🎓', desc: 'Register new student' },
              { label: 'Add Teacher', href: '/teachers', icon: '👨‍🏫', desc: 'Add faculty member' },
              { label: 'Create Subject', href: '/subjects', icon: '📚', desc: 'Define new course' },
              { label: 'Build Timetable', href: '/routine', icon: '🗓️', desc: 'Schedule classes' },
              { label: 'View Reports', href: '/reports', icon: '📊', desc: 'Attendance analytics' },
              { label: 'Send Notice', href: '/notifications', icon: '🔔', desc: 'Notify teachers' },
            ].map((action) => (
              <a key={action.label} href={action.href} className={styles.quickActionItem}>
                <span className={styles.quickActionEmoji}>{action.icon}</span>
                <div>
                  <span className={styles.quickActionLabel}>{action.label}</span>
                  <span className={styles.quickActionDesc}>{action.desc}</span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className={styles.activityCard}>
          <h3 className={styles.sectionTitle}>Recent Activity</h3>
          <div className={styles.activityList}>
            {[
              { text: 'Attendance marked for CSE-3rd Sem', time: '2 min ago', type: 'attendance' },
              { text: 'New student registered: Rahul Sharma', time: '15 min ago', type: 'student' },
              { text: 'Timetable updated for ECE Dept', time: '1 hr ago', type: 'routine' },
              { text: 'Notice sent to all teachers', time: '2 hrs ago', type: 'notification' },
              { text: 'Prof. Ananya Bose verified', time: '3 hrs ago', type: 'teacher' },
              { text: 'Monthly report generated', time: '5 hrs ago', type: 'report' },
            ].map((activity, i) => (
              <div key={i} className={styles.activityItem}>
                <div className={`${styles.activityDot} ${styles[`dot_${activity.type}`]}`} />
                <div className={styles.activityContent}>
                  <p className={styles.activityText}>{activity.text}</p>
                  <span className={styles.activityTime}>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
