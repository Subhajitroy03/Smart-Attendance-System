'use client';
import React, { useState, useRef, useEffect } from 'react';
import styles from './LiveAttendance.module.css';

interface ClassroomView {
  id: string;
  name: string;
  roomNumber: string;
  studentsCount: number;
  image?: string;
}

export default function LiveAttendance({ classrooms }: { classrooms: ClassroomView[] }) {
  const [active, setActive] = useState<ClassroomView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const startLocalCamera = async () => {
      if (!active) return;
      setError(null);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
      } catch (err: any) {
        console.error('Camera start error:', err);
        setError('Unable to access camera. Please allow camera permission in your browser.');
      }
    };

    startLocalCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (videoRef.current) videoRef.current.srcObject = null;
    };
  }, [active]);

  const closeModal = () => {
    setActive(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Live Attendance (Camera Views)</h3>
      <p className={styles.subtitle}>Click a classroom to open the live camera view (uses your webcam)</p>
      <div className={styles.grid}>
        {classrooms.map((c) => (
          <div key={c.id} className={styles.card} onClick={() => setActive(c)} role="button" tabIndex={0}>
            <div className={styles.thumb}>
              <div className={styles.cameraIcon}>📷</div>
            </div>
            <div className={styles.info}>
              <div className={styles.name}>{c.name}</div>
              <div className={styles.meta}>{c.roomNumber} · {c.studentsCount} students</div>
            </div>
          </div>
        ))}
      </div>

      {active && (
        <div className={styles.modal} onClick={closeModal}>
          <div className={styles.modalInner} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h4>{active.name} — {active.roomNumber}</h4>
              <button className={styles.closeBtn} onClick={closeModal}>✕</button>
            </div>

            <div className={styles.liveWrap}>
              <div className={styles.liveViewVideoWrap}>
                {error ? (
                  <div className={styles.error}>{error}</div>
                ) : (
                  <video ref={videoRef} className={styles.liveViewVideo} playsInline muted />
                )}
              </div>

              <div className={styles.controls}>
                <div className={styles.controlItem}><strong>Zoom:</strong> 1.0x</div>
                <div className={styles.controlItem}><strong>Feed:</strong> Local webcam</div>
                <div className={styles.controlItem}><strong>Students:</strong> {active.studentsCount}</div>
                {error && <div style={{ color: 'var(--rose)', marginTop: 8 }}>{error}</div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
