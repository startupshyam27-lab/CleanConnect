'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button/Button';
import { Card } from '@/components/ui/Card/Card';
import styles from './Location.module.css';

export default function LocationPage() {
  const router = useRouter();
  const [detecting, setDetecting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setErrorMsg('Geolocation is not supported by your browser. We need this to find nearby workers.');
      return;
    }

    setDetecting(true);
    setErrorMsg('');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude, accuracy } = position.coords;
          
          if (accuracy > 100) {
            setErrorMsg(`GPS Accuracy is poor (${Math.round(accuracy)}m). Please move to a clear area or try again.`);
            setDetecting(false);
            return;
          }

          // Optionally save to backend if user is logged in
          fetch('/api/location/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude, longitude, accuracy })
          }).catch(console.error);

          // Proceed to workers page with coordinates
          router.push(`/workers?latitude=${latitude}&longitude=${longitude}&accuracy=${accuracy}`);
        } catch (error) {
          setErrorMsg('An error occurred while saving your location.');
          setDetecting(false);
        }
      },
      (error) => {
        let msg = 'Unable to retrieve your location.';
        if (error.code === error.PERMISSION_DENIED) {
          msg = 'Location permission denied. Please allow location access in your browser settings to find nearby workers.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          msg = 'Location information is unavailable.';
        } else if (error.code === error.TIMEOUT) {
          msg = 'The request to get user location timed out.';
        }
        setErrorMsg(msg);
        setDetecting(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0 // Do not use cached location
      }
    );
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <button onClick={() => router.back()} className={styles.backBtn}>←</button>
        <span className={styles.headerTitle}>Locate Nearby Workers</span>
      </header>

      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          <span className={styles.icon}>📍</span>
        </div>
        <h2 className={styles.title}>Where are you right now?</h2>
        <p className={styles.subtitle}>
          We use real-time GPS to connect you with top-rated professionals exactly where you are.
        </p>

        {errorMsg && (
          <div style={{ color: 'var(--danger)', marginBottom: '1rem', fontSize: '0.875rem', textAlign: 'center', backgroundColor: '#FEF2F2', padding: '1rem', borderRadius: '8px' }}>
            {errorMsg}
          </div>
        )}

        <Card className={styles.card}>
          <div className={styles.field} style={{ textAlign: 'center', margin: '2rem 0' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              {detecting ? 'Detecting your precise location...' : 'Tap below to find workers near you.'}
            </p>
            <Button 
              size="full" 
              onClick={handleDetectLocation}
              isLoading={detecting}
            >
              {detecting ? 'Detecting...' : '🎯 Detect My Live Location'}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
