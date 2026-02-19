'use client';
import { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend
} from 'recharts';
import styles from './ReportsPage.module.css';

const DEMO_STUDENT_REPORT = [
  { name: 'Arjun Sharma', roll: 'UR202101', dept: 'CSE', sem: 5, total: 120, attended: 114, percentage: 95 },
  { name: 'Priya Patel', roll: 'UR202215', dept: 'ECE', sem: 3, total: 110, attended: 95, percentage: 86.4 },
  { name: 'Rahul Kumar', roll: 'UR202330', dept: 'ME', sem: 1, total: 90, attended: 54, percentage: 60 },
  { name: 'Ananya Singh', roll: 'UR202108', dept: 'CSE', sem: 5, total: 120, attended: 110, percentage: 91.7 },
  { name: 'Deepak Verma', roll: 'UR202222', dept: 'CE', sem: 3, total: 100, attended: 62, percentage: 62 },
  { name: 'Monika Das', roll: 'UR202106', dept: 'CSE', sem: 5, total: 120, attended: 118, percentage: 98.3 },
  { name: 'Suresh Rao', roll: 'UR202107', dept: 'ECE', sem: 3, total: 110, attended: 88, percentage: 80 },
  { name: 'Kavya Menon', roll: 'UR202108', dept: 'ME', sem: 1, total: 90, attended: 45, percentage: 50 },
];

const DEPT_DATA = [
  { dept: 'CSE', avg: 93.2 },
  { dept: 'ECE', avg: 88.5 },
  { dept: 'ME', avg: 72.1 },
  { dept: 'CE', avg: 85.4 },
  { dept: 'EE', avg: 87.9 },
];

const PIE_DATA = [
  { name: '≥75% (Pass)', value: 68, color: '#10b981' },
  { name: '60–74% (At Risk)', value: 18, color: '#f59e0b' },
  { name: '<60% (Low)', value: 14, color: '#f43f5e' },
];

export default function ReportsPage() {
  const [view, setView] = useState<'student' | 'subject' | 'class'>('student');
  const [search, setSearch] = useState('');

  const filtered = DEMO_STUDENT_REPORT.filter(s =>
    !search ||
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll.toLowerCase().includes(search.toLowerCase())
  );

  const low = filtered.filter(s => s.percentage < 75);

  const getColor = (pct: number) => {
    if (pct >= 75) return 'var(--green)';
    if (pct >= 60) return 'var(--amber)';
    return 'var(--rose)';
  };

  const getBadge = (pct: number) => {
    if (pct >= 75) return 'badge-success';
    if (pct >= 60) return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Reports & Analytics</h1>
          <p className={styles.pageSubtitle}>Comprehensive attendance insights</p>
        </div>
        <button className={styles.exportBtn} onClick={() => {
          const csv = [
            ['Name', 'Roll', 'Dept', 'Sem', 'Total', 'Attended', '%'].join(','),
            ...DEMO_STUDENT_REPORT.map(s => [s.name, s.roll, s.dept, s.sem, s.total, s.attended, s.percentage].join(','))
          ].join('\n');
          const a = document.createElement('a');
          a.href = `data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`;
          a.download = 'attendance_report.csv';
          a.click();
        }}>
          <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15">
            <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryGrid}>
        {[
          { label: 'Avg Attendance', value: '84.7%', icon: '📊', color: 'gold' },
          { label: 'Students Passing', value: '68%', icon: '✅', color: 'green' },
          { label: 'At Risk (<75%)', value: '32%', icon: '⚠️', color: 'amber' },
          { label: 'Critical (<60%)', value: '14%', icon: '🚨', color: 'rose' },
        ].map(c => (
          <div key={c.label} className={`${styles.summaryCard} ${styles[`card_${c.color}`]}`}>
            <span className={styles.cardEmoji}>{c.icon}</span>
            <div>
              <p className={styles.cardValue}>{c.value}</p>
              <p className={styles.cardLabel}>{c.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Department-wise Attendance</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={DEPT_DATA} margin={{ top: 5, right: 5, bottom: 5, left: -15 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="dept" tick={{ fill: '#545c72', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} tick={{ fill: '#545c72', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                labelStyle={{ color: 'var(--text-muted)' }}
                itemStyle={{ color: 'var(--accent-gold)' }}
              />
              <Bar dataKey="avg" name="Attendance %" radius={[4, 4, 0, 0]}>
                {DEPT_DATA.map((entry, i) => (
                  <Cell key={i} fill={entry.avg >= 85 ? '#10b981' : entry.avg >= 75 ? '#f59e0b' : '#f43f5e'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Attendance Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={PIE_DATA} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} paddingAngle={3}>
                {PIE_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }}
                itemStyle={{ color: 'var(--text-primary)' }}
              />
              <Legend formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Low Attendance Alert */}
      {low.length > 0 && (
        <div className={styles.alertCard}>
          <div className={styles.alertHeader}>
            <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <h3>Low Attendance Alert — {low.length} Student{low.length > 1 ? 's' : ''} Below 75%</h3>
          </div>
          <div className={styles.alertList}>
            {low.map(s => (
              <div key={s.roll} className={styles.alertItem}>
                <div className={styles.alertStudentInfo}>
                  <span className={styles.alertName}>{s.name}</span>
                  <span className={styles.alertRoll}>{s.roll} • {s.dept}</span>
                </div>
                <div className={styles.alertPct} style={{ color: getColor(s.percentage) }}>
                  {s.percentage}%
                </div>
                <div className={styles.alertBar}>
                  <div className={styles.alertBarFill} style={{ width: `${s.percentage}%`, background: getColor(s.percentage) }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div>
        <div className={styles.tabs}>
          {(['student', 'subject', 'class'] as const).map(t => (
            <button key={t} className={`${styles.tab} ${view === t ? styles.tabActive : ''}`} onClick={() => setView(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}-wise
            </button>
          ))}
        </div>

        {/* Student Report Table */}
        <div className={styles.reportCard}>
          <div className={styles.searchBar}>
            <input type="text" placeholder="Search students..." value={search} onChange={e => setSearch(e.target.value)} className={styles.searchInput} />
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Dept / Sem</th>
                  <th>Total Classes</th>
                  <th>Attended</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.roll} className={styles.tableRow}>
                    <td>
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem' }}>{s.name}</p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{s.roll}</p>
                      </div>
                    </td>
                    <td><span className="badge badge-info">{s.dept} — Sem {s.sem}</span></td>
                    <td>{s.total}</td>
                    <td>{s.attended}</td>
                    <td>
                      <div className={styles.pctCell}>
                        <span style={{ color: getColor(s.percentage), fontWeight: 700 }}>{s.percentage}%</span>
                        <div className={styles.miniBar}>
                          <div className={styles.miniBarFill} style={{ width: `${s.percentage}%`, background: getColor(s.percentage) }} />
                        </div>
                      </div>
                    </td>
                    <td><span className={`badge ${getBadge(s.percentage)}`}>{s.percentage >= 75 ? 'Good' : s.percentage >= 60 ? 'At Risk' : 'Low'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
