'use client';
import { useState, useRef, useEffect } from 'react';
import styles from './ChatPage.module.css';

interface Message {
  id: string;
  text: string;
  fromAdmin: boolean;
  time: string;
}

interface ChatThread {
  teacherId: string;
  teacherName: string;
  abbreviation: string;
  department: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
}

const THREADS: ChatThread[] = [
  { teacherId: '1', teacherName: 'Dr. Ananya Bose', abbreviation: 'ANB', department: 'CSE', lastMessage: 'Thank you for the update!', lastTime: '10:45 AM', unread: 0 },
  { teacherId: '2', teacherName: 'Prof. Rakesh Gupta', abbreviation: 'RKG', department: 'ECE', lastMessage: 'I have a query about the timetable', lastTime: '9:30 AM', unread: 2 },
  { teacherId: '3', teacherName: 'Dr. Meera Joshi', abbreviation: 'MRJ', department: 'ME', lastMessage: 'Attendance submitted', lastTime: 'Yesterday', unread: 0 },
  { teacherId: '4', teacherName: 'Prof. Sanjay Das', abbreviation: 'SND', department: 'CSE', lastMessage: 'Can we reschedule the class?', lastTime: 'Yesterday', unread: 1 },
];

const DEMO_MESSAGES: Record<string, Message[]> = {
  '1': [
    { id: '1', text: 'Good morning! Just wanted to confirm the attendance submission deadline.', fromAdmin: false, time: '10:30 AM' },
    { id: '2', text: 'Good morning Dr. Bose! The deadline is the 5th of every month.', fromAdmin: true, time: '10:35 AM' },
    { id: '3', text: 'Thank you for the update!', fromAdmin: false, time: '10:45 AM' },
  ],
  '2': [
    { id: '1', text: 'Sir, I have a query about the timetable for next week.', fromAdmin: false, time: '9:30 AM' },
    { id: '2', text: 'Please go ahead, Prof. Gupta.', fromAdmin: true, time: '9:32 AM' },
  ],
  '3': [
    { id: '1', text: 'Sir, I have submitted the attendance for February.', fromAdmin: false, time: 'Yesterday' },
    { id: '2', text: 'Received. Thank you Dr. Joshi!', fromAdmin: true, time: 'Yesterday' },
  ],
  '4': [
    { id: '1', text: 'Can we reschedule the Thursday DB class to Friday?', fromAdmin: false, time: 'Yesterday' },
  ],
};

export default function ChatPage() {
  const [selectedThread, setSelectedThread] = useState<ChatThread | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [threads, setThreads] = useState(THREADS);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedThread) {
      setMessages(DEMO_MESSAGES[selectedThread.teacherId] || []);
      setThreads(prev => prev.map(t => t.teacherId === selectedThread.teacherId ? { ...t, unread: 0 } : t));
    }
  }, [selectedThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim() || !selectedThread) return;
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const msg: Message = { id: Date.now().toString(), text: input.trim(), fromAdmin: true, time: now };
    setMessages(prev => [...prev, msg]);
    setThreads(prev => prev.map(t => t.teacherId === selectedThread.teacherId ? { ...t, lastMessage: input.trim(), lastTime: now } : t));
    setInput('');
  };

  const initials = (name: string) => name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Chat</h1>
        <p className={styles.pageSubtitle}>One-to-one communication with teachers</p>
      </div>

      <div className={styles.chatContainer}>
        {/* Sidebar */}
        <div className={styles.chatSidebar}>
          <div className={styles.chatSearch}>
            <input type="text" placeholder="Search teachers..." className={styles.chatSearchInput} />
          </div>
          <div className={styles.threadList}>
            {threads.map(thread => (
              <div
                key={thread.teacherId}
                className={`${styles.threadItem} ${selectedThread?.teacherId === thread.teacherId ? styles.threadActive : ''}`}
                onClick={() => setSelectedThread(thread)}
              >
                <div className={styles.threadAvatar}>
                  <span>{initials(thread.teacherName)}</span>
                </div>
                <div className={styles.threadInfo}>
                  <div className={styles.threadTop}>
                    <span className={styles.threadName}>{thread.teacherName}</span>
                    <span className={styles.threadTime}>{thread.lastTime}</span>
                  </div>
                  <div className={styles.threadBottom}>
                    <span className={styles.threadPreview}>{thread.lastMessage}</span>
                    {thread.unread > 0 && <span className={styles.unreadBadge}>{thread.unread}</span>}
                  </div>
                  <span className={styles.threadDept}>{thread.department} · {thread.abbreviation}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className={styles.chatArea}>
          {selectedThread ? (
            <>
              <div className={styles.chatHeader}>
                <div className={styles.chatHeaderAvatar}>
                  <span>{initials(selectedThread.teacherName)}</span>
                </div>
                <div>
                  <h3 className={styles.chatHeaderName}>{selectedThread.teacherName}</h3>
                  <p className={styles.chatHeaderDept}>{selectedThread.department} Department · {selectedThread.abbreviation}</p>
                </div>
              </div>

              <div className={styles.messagesContainer}>
                {messages.map(msg => (
                  <div key={msg.id} className={`${styles.messageBubble} ${msg.fromAdmin ? styles.bubbleAdmin : styles.bubbleTeacher}`}>
                    <div className={styles.bubbleContent}>
                      <p>{msg.text}</p>
                      <span className={styles.bubbleTime}>{msg.time}</span>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              <div className={styles.inputArea}>
                <input
                  type="text"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Type a message..."
                  className={styles.messageInput}
                />
                <button className={styles.sendBtn} onClick={sendMessage} disabled={!input.trim()}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18">
                    <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                  </svg>
                </button>
              </div>
            </>
          ) : (
            <div className={styles.noChatSelected}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" width="56" height="56">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
              </svg>
              <h3>Select a Conversation</h3>
              <p>Choose a teacher from the list to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
