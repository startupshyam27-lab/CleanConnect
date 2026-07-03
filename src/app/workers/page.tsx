'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card } from '@/components/ui/Card/Card';
import { Button } from '@/components/ui/Button/Button';
import { Badge } from '@/components/ui/Badge/Badge';
import styles from './Workers.module.css';

function WorkersContent() {
  const searchParams = useSearchParams();
  const latParam = searchParams.get('latitude');
  const lngParam = searchParams.get('longitude');
  const accParam = searchParams.get('accuracy');
  
  const [latitude, setLatitude] = useState(latParam || '');
  const [longitude, setLongitude] = useState(lngParam || '');
  const [accuracy, setAccuracy] = useState(accParam || '');
  const [address, setAddress] = useState('Detecting address...');
  const [lastUpdated, setLastUpdated] = useState('Just now');
  const [radius, setRadius] = useState('5');

  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Reverse geocode to get address
  const fetchAddress = async (lat: string, lng: string) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await res.json();
      if (data && data.address) {
        const addr = data.address.suburb || data.address.neighbourhood || data.address.residential || data.address.city || data.address.town;
        setAddress(addr ? `${addr}, ${data.address.state || ''}` : 'Unknown Location');
      }
    } catch (e) {
      setAddress('Address unavailable');
    }
  };

  const fetchWorkers = async (lat: string, lng: string, rad: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/workers?latitude=${lat}&longitude=${lng}&radius=${rad}`);
      const data = await res.json();
      if (data.workers) setWorkers(data.workers);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLastUpdated('Just now');
    }
  };

  useEffect(() => {
    if (latitude && longitude) {
      fetchAddress(latitude, longitude);
      fetchWorkers(latitude, longitude, radius);
    }
  }, [latitude, longitude, radius]);

  const handleRefresh = () => {
    setRefreshing(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: newLat, longitude: newLng, accuracy: newAcc } = position.coords;
        if (newAcc > 100) {
          alert(`GPS accuracy too low (${Math.round(newAcc)}m). Move to a clearer area.`);
          setRefreshing(false);
          return;
        }
        setLatitude(newLat.toString());
        setLongitude(newLng.toString());
        setAccuracy(newAcc.toString());
      },
      (err) => {
        alert('Failed to get fresh GPS location.');
        setRefreshing(false);
      },
      { enableHighAccuracy: true, maximumAge: 0, timeout: 10000 }
    );
  };

  if (!latitude || !longitude) {
    return <div className={styles.loading}>Location not provided. Please go back and detect location.</div>;
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.logo}>💧 CleanConnect</span>
        </div>
      </header>

      {/* Live Location Bar */}
      <div className={styles.locationBar}>
        <div className={styles.locHeader}>
          <span className={styles.locIcon}>📍</span>
          <div>
            <h3 className={styles.locTitle}>Current Location</h3>
            <p className={styles.locAddress}>{address}</p>
          </div>
          <Button variant="outline" size="small" onClick={handleRefresh} isLoading={refreshing} className={styles.refreshBtn}>
            {refreshing ? '...' : 'Refresh'}
          </Button>
        </div>
        <div className={styles.locMeta}>
          <span>Accuracy: {Math.round(Number(accuracy))}m</span>
          <span>•</span>
          <span>Updated: {lastUpdated}</span>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.filtersHeader}>
          <div>
            <h2 className={styles.title}>Nearby Professionals</h2>
            <p className={styles.subtitle}>{workers.length} found near you</p>
          </div>
          <select 
            className={styles.radiusSelect} 
            value={radius} 
            onChange={(e) => setRadius(e.target.value)}
          >
            <option value="3">Within 3 km</option>
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
            <option value="15">Within 15 km</option>
            <option value="20">Within 20 km</option>
          </select>
        </div>

        <div className={styles.workerList}>
          {loading ? (
            <div className={styles.skeletonContainer}>
              <p>Finding nearby cleaning professionals...</p>
              <div className={styles.skeletonCard}></div>
              <div className={styles.skeletonCard}></div>
            </div>
          ) : workers.length === 0 ? (
            <p className={styles.noWorkers}>No available workers within {radius} km right now.</p>
          ) : (
            workers.map(worker => (
              <Card key={worker.id} className={styles.workerCard}>
                <div className={styles.workerHeader}>
                  <div className={styles.avatar}>
                    {worker.photo ? <img src={worker.photo} alt={worker.fullName} /> : <div className={styles.avatarPlaceholder}>{worker.fullName[0]}</div>}
                  </div>
                  <div className={styles.workerInfo}>
                    <h3 className={styles.workerName}>{worker.fullName}</h3>
                    <div className={styles.workerMeta}>
                      <span>⭐ 4.8</span>
                      <span>•</span>
                      <span>125 Jobs</span>
                    </div>
                  </div>
                  <Badge variant="success">Available Now</Badge>
                </div>
                
                <div className={styles.distanceMeta}>
                  <span className={styles.distIcon}>📏</span> <strong>{worker.distance} km Away</strong>
                  <span style={{margin: '0 8px', color: '#CBD5E1'}}>|</span>
                  <span className={styles.distIcon}>⏱</span> <strong>Approx. {worker.estimatedArrivalMins} mins</strong>
                </div>

                <div className={styles.services}>
                  {worker.services.slice(0, 3).map((s: string, idx: number) => (
                    <span key={idx} className={styles.serviceTag}>{s}</span>
                  ))}
                  {worker.services.length > 3 && <span className={styles.serviceTag}>+{worker.services.length - 3}</span>}
                </div>

                <a href={`tel:${worker.phone}`} style={{textDecoration: 'none'}}>
                  <Button size="full" className={styles.callBtn}>
                    Book Service (Call Now)
                  </Button>
                </a>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default function WorkersPage() {
  return (
    <Suspense fallback={<div className={styles.loading}>Loading...</div>}>
      <WorkersContent />
    </Suspense>
  );
}
