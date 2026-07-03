'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card/Card';
import { Toggle } from '@/components/ui/Toggle/Toggle';
import { Button } from '@/components/ui/Button/Button';
import { Badge } from '@/components/ui/Badge/Badge';
import styles from './Dashboard.module.css';

export default function WorkerDashboard() {
  const router = useRouter();
  const [worker, setWorker] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetch('/api/workers/profile')
      .then(res => res.json())
      .then(data => {
        if (data.worker) setWorker(data.worker);
        else router.push('/login');
        setLoading(false);
      });
  }, [router]);

  // Handle Background GPS Updates
  const sendLocationUpdate = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (accuracy <= 100) {
          fetch('/api/location/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude, longitude, accuracy })
          }).catch(console.error);
        }
      },
      (err) => console.error('GPS error:', err),
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
  };

  useEffect(() => {
    const isAvailable = worker?.availability?.isAvailable;
    const hasActiveSubscription = worker?.subscriptions?.length > 0;
    
    if (isAvailable && hasActiveSubscription) {
      // Send immediately
      sendLocationUpdate();
      // Then every 2 minutes
      intervalRef.current = setInterval(sendLocationUpdate, 2 * 60 * 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [worker?.availability?.isAvailable, worker?.subscriptions?.length]);

  const handleToggle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const isAvailable = e.target.checked;
    
    if (isAvailable) {
      if (!navigator.geolocation) {
        alert("Your browser doesn't support GPS. You cannot go online.");
        return;
      }
      // Check permissions upfront if possible by forcing a fetch
      try {
        await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
        });
      } catch (err) {
        alert("Please enable location permissions in your browser to go online.");
        return;
      }
    }

    setToggling(true);
    try {
      const res = await fetch('/api/workers/toggle', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable }),
      });
      const data = await res.json();
      if (data.success) {
        setWorker({ 
          ...worker, 
          availability: { ...worker.availability, isAvailable: data.isAvailable } 
        });
      } else {
        alert(data.error);
      }
    } finally {
      setToggling(false);
    }
  };

  const handleLogout = async () => {
    setLogoutLoading(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  if (loading) return <div className={styles.loading}>Loading dashboard...</div>;

  const hasActiveSubscription = worker?.subscriptions?.length > 0;
  const isAvailable = worker?.availability?.isAvailable || false;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>💧 CleanConnect</span>
        </div>
        <button onClick={handleLogout} disabled={logoutLoading} className={styles.logoutBtn}>
          {logoutLoading ? '...' : 'Logout'}
        </button>
      </header>

      <div className={styles.content}>
        <div className={styles.welcomeSection}>
          <h1 className={styles.greeting}>Good Morning, {worker?.fullName?.split(' ')[0]}!</h1>
          <p className={styles.subtitle}>Ready for today's jobs?</p>
        </div>

        <Card className={styles.toggleCard}>
          <h3 className={styles.cardTitle}>Real-Time Availability & GPS</h3>
          <div className={styles.toggleWrapper}>
            <Toggle 
              checked={isAvailable} 
              onChange={handleToggle} 
              disabled={toggling || !hasActiveSubscription} 
            />
            <span className={styles.statusText} style={{ color: isAvailable ? 'var(--success)' : 'var(--danger)' }}>
              {isAvailable ? 'Online' : 'Offline'}
            </span>
          </div>
          <p className={styles.toggleHint}>
            {isAvailable 
              ? 'Your live GPS location is being streamed to nearby customers.'
              : 'Toggle ON to stream your location and receive nearby requests.'}
          </p>
        </Card>

        <Card className={styles.subscriptionCard}>
          <h3 className={styles.cardTitle}>Subscription Summary</h3>
          {hasActiveSubscription ? (
            <div className={styles.subDetails}>
              <div className={styles.subRow}>
                <span className={styles.subLabel}>CURRENT PLAN</span>
                <Badge variant="warning">Premium Pro</Badge>
              </div>
              <div className={styles.progressBarWrapper}>
                <div className={styles.progressBar} style={{ width: '60%' }}></div>
              </div>
              <div className={styles.subFooter}>
                <span>Active</span>
                <span>Auto-renews automatically</span>
              </div>
            </div>
          ) : (
            <div className={styles.noSub}>
              <Badge variant="danger" className={styles.mb2}>Subscription Expired</Badge>
              <p className={styles.subHint}>You need an active subscription to be visible to customers.</p>
              <Button size="full" onClick={() => router.push('/subscription')}>Renew Now</Button>
            </div>
          )}
        </Card>

        <div className={styles.quickActions}>
          <h3 className={styles.sectionTitle}>Quick Actions</h3>
          <div className={styles.grid}>
            <Card className={styles.actionCard}>
              <div className={styles.actionIcon}>👤</div>
              <span>Edit Profile</span>
            </Card>
            <Card className={styles.actionCard}>
              <div className={styles.actionIcon}>⚙️</div>
              <span>Manage Services</span>
            </Card>
            <Card className={styles.actionCard}>
              <div className={styles.actionIcon}>💳</div>
              <span>Subscription</span>
            </Card>
            <Card className={styles.actionCard}>
              <div className={styles.actionIcon}>📞</div>
              <span>Help & Support</span>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
