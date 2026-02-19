'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';
import { FormInput, FormTextArea, Button, FormActions } from '@/components/ui/FormComponents';
import styles from './NotificationsPage.module.css';

interface Notification {
  id: string;
  title: string;
  message: string;
  recipients: string;
  createdAt: string;
  readCount: number;
  totalRecipients: number;
}

const DEMO_NOTIFICATIONS: Notification[] = [
  { id: '1', title: 'Monthly Attendance Submission Reminder', message: 'All teachers must submit the monthly attendance sheets by 5th of the following month. Please ensure all records are accurate and complete before submission.', recipients: 'All Teachers', createdAt: '2026-02-18T10:00:00', readCount: 82, totalRecipients: 94 },
  { id: '2', title: 'Holiday Announcement — Holi', message: 'The institution will remain closed on March 14 (Holi). Classes will resume from March 15. Please plan your attendance accordingly.', recipients: 'All Teachers', createdAt: '2026-02-15T09:30:00', readCount: 94, totalRecipients: 94 },
  { id: '3', title: 'Examination Schedule Released', message: 'The mid-semester examination schedule has been published. Teaching staff must ensure syllabus completion before Feb 28.', recipients: 'CSE, ECE Dept', createdAt: '2026-02-10T14:00:00', readCount: 28, totalRecipients: 30 },
  { id: '4', title: 'Faculty Meeting — Feb 22', message: 'There will be a mandatory faculty meeting on February 22, 2026 at 2:00 PM in the conference hall.', recipients: 'All Teachers', createdAt: '2026-02-08T08:00:00', readCount: 90, totalRecipients: 94 },
];

const formatDate = (iso: string) => {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(DEMO_NOTIFICATIONS);
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [recipients, setRecipients] = useState('all');
  const [sending, setSending] = useState(false);
  const [selected, setSelected] = useState<Notification | null>(null);

  const handleSend = async () => {
    if (!title.trim() || !message.trim()) { toast.error('Please fill in all fields'); return; }
    setSending(true);
    await new Promise(r => setTimeout(r, 800));
    const newNotif: Notification = {
      id: Date.now().toString(),
      title,
      message,
      recipients: recipients === 'all' ? 'All Teachers' : recipients,
      createdAt: new Date().toISOString(),
      readCount: 0,
      totalRecipients: recipients === 'all' ? 94 : 20,
    };
    setNotifications(prev => [newNotif, ...prev]);
    toast.success('Notification sent!');
    setModalOpen(false);
    setTitle('');
    setMessage('');
    setSending(false);
  };

  const handleDelete = (id: string) => {
    if (!confirm('Delete this notification?')) return;
    setNotifications(prev => prev.filter(n => n.id !== id));
    toast.success('Notification deleted');
  };

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Notifications</h1>
          <p className={styles.pageSubtitle}>Announcements sent to teachers</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
          </svg>
          New Notification
        </Button>
      </div>

      <div className={styles.notificationsList}>
        {notifications.map(notif => (
          <div key={notif.id} className={styles.notifCard} onClick={() => setSelected(notif)}>
            <div className={styles.notifIcon}>
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
              </svg>
            </div>
            <div className={styles.notifContent}>
              <div className={styles.notifHeader}>
                <h3 className={styles.notifTitle}>{notif.title}</h3>
                <span className={styles.notifTime}>{formatDate(notif.createdAt)}</span>
              </div>
              <p className={styles.notifMessage}>{notif.message}</p>
              <div className={styles.notifMeta}>
                <span className="badge badge-info">{notif.recipients}</span>
                <span className={styles.readRate}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12"><path d="M10 12a2 2 0 100-4 2 2 0 000 4z" /><path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" /></svg>
                  {notif.readCount}/{notif.totalRecipients} read
                </span>
                <div className={styles.readBarContainer}>
                  <div className={styles.readBar} style={{ width: `${(notif.readCount / notif.totalRecipients) * 100}%` }} />
                </div>
              </div>
            </div>
            <button
              className={styles.deleteBtn}
              onClick={e => { e.stopPropagation(); handleDelete(notif.id); }}
              title="Delete"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {/* Send Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Send New Notification" size="md">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <FormInput label="Title *" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Faculty Meeting Reminder" />
          <div>
            <label style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.5px', textTransform: 'uppercase', display: 'block', marginBottom: 7 }}>Recipients</label>
            <select
              style={{ width: '100%', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '11px 14px', fontSize: '0.875rem', color: 'var(--text-primary)', fontFamily: 'var(--font-body)', appearance: 'none' }}
              value={recipients}
              onChange={e => setRecipients(e.target.value)}
            >
              <option value="all">All Teachers</option>
              <option value="CSE">CSE Department</option>
              <option value="ECE">ECE Department</option>
              <option value="ME">ME Department</option>
              <option value="CE">CE Department</option>
            </select>
          </div>
          <FormTextArea label="Message *" value={message} onChange={e => setMessage(e.target.value)} placeholder="Write your announcement here..." rows={5} />
          <FormActions>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button loading={sending} onClick={handleSend}>
              <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
              Send Notification
            </Button>
          </FormActions>
        </div>
      </Modal>

      {/* View Modal */}
      {selected && (
        <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Notification" size="md">
          <div className={styles.viewNotif}>
            <h2 className={styles.viewTitle}>{selected.title}</h2>
            <p className={styles.viewTime}>{formatDate(selected.createdAt)}</p>
            <div className={styles.viewMeta}>
              <span className="badge badge-info">{selected.recipients}</span>
              <span className={styles.readRate}>{selected.readCount}/{selected.totalRecipients} teachers read</span>
            </div>
            <p className={styles.viewMessage}>{selected.message}</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
