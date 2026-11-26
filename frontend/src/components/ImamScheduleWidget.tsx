import React, { useState, useEffect } from 'react';
import { Calendar, UserCheck, BookOpen, User } from 'lucide-react';

interface FridaySchedule {
  id: string;
  friday_date: string;
  khatib_name?: string;
  imam_name?: string;
  bilal_name?: string;
  khutbah_title?: string;
}

const formatLocalDateISO = (d: Date): string => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getNextFridayISO = (): string => {
  const now = new Date();
  const day = now.getDay();
  const diff = (5 - day + 7) % 7;
  const fri = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  return formatLocalDateISO(fri);
};

const ImamScheduleWidget: React.FC = () => {
  const [fridaySchedules, setFridaySchedules] = useState<FridaySchedule[]>([]);
  const [loading, setLoading] = useState(true);

  const todayISO = formatLocalDateISO(new Date());
  const nextFridayISO = getNextFridayISO();

  useEffect(() => {
    fetch('/api/v1/public/imam-schedules')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setFridaySchedules(json.fridaySchedules || []);
        }
      })
      .catch((err) => console.error('Failed to load friday schedules:', err))
      .finally(() => setLoading(false));
  }, []);

  const sortedFridaysAsc = [...fridaySchedules].sort((a, b) => a.friday_date.localeCompare(b.friday_date));
  const upcomingFriday: FridaySchedule = sortedFridaysAsc.find((f) => f.friday_date >= todayISO) ||
    fridaySchedules[0] || {
      id: 'placeholder',
      friday_date: nextFridayISO,
      imam_name: 'Akan Dimaklumkan',
      khatib_name: 'Akan Dimaklumkan',
      bilal_name: 'Akan Dimaklumkan',
      khutbah_title: 'Khutbah Jumaat Masjid Al-Hadhari'
    };

  const formatDateDisplay = (iso: string) => {
    try {
      const [y, m, d] = iso.split('-').map(Number);
      return new Date(y, m - 1, d).toLocaleDateString('ms-MY', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      className="card"
      style={{
        padding: '1.75rem',
        border: '1.5px solid rgba(10, 79, 50, 0.18)',
        borderTop: '4px solid var(--color-primary)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
        backgroundColor: '#FFFFFF'
      }}
    >
      <div>
        {/* Card Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.25rem',
            paddingBottom: '0.9rem',
            borderBottom: '1px solid rgba(0, 0, 0, 0.06)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <UserCheck size={24} color="var(--color-accent)" />
            <h2 style={{ margin: 0, fontSize: '1.35rem', color: 'var(--color-primary-dark)' }}>
              Jadual Imam Solat Jumaat
            </h2>
          </div>
          <span
            style={{
              backgroundColor: 'var(--color-bg-alt)',
              color: 'var(--color-primary)',
              padding: '0.28rem 0.7rem',
              borderRadius: '999px',
              fontSize: '0.76rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              whiteSpace: 'nowrap'
            }}
          >
            <Calendar size={12} /> {formatDateDisplay(upcomingFriday.friday_date)}
          </span>
        </div>

        {/* Featured Friday Box matching PrayerTimes emerald & gold theme */}
        <div
          style={{
            background: 'linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)',
            borderRadius: '14px',
            padding: '1.25rem',
            color: 'white',
            marginBottom: '1.15rem',
            minHeight: '198px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 8px 20px -6px rgba(10, 79, 50, 0.35)'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.9rem',
              marginBottom: '0.8rem'
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                backgroundColor: 'rgba(212, 175, 55, 0.2)',
                border: '1.5px solid var(--color-accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <User size={22} color="var(--color-accent-light)" />
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--color-accent-light)',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em'
                }}
              >
                Imam Bertugas • Jumaat
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#FFFFFF', lineHeight: 1.25, marginTop: '0.15rem' }}>
                {loading ? 'Memuatkan...' : upcomingFriday.imam_name || 'Akan Dimaklumkan'}
              </div>
            </div>
          </div>

          {/* Khatib & Bilal Split Bar */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              backgroundColor: 'rgba(0, 0, 0, 0.22)',
              borderRadius: '10px',
              padding: '0.65rem 0.85rem',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              gap: '0.75rem',
              marginBottom: '0.75rem'
            }}
          >
            <div>
              <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Khatib
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#FFFFFF', marginTop: '0.1rem' }}>
                {upcomingFriday.khatib_name || upcomingFriday.imam_name || 'Akan Dimaklumkan'}
              </div>
            </div>
            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.12)', paddingLeft: '0.75rem' }}>
              <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Bilal
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#FFFFFF', marginTop: '0.1rem' }}>
                {upcomingFriday.bilal_name || '-'}
              </div>
            </div>
          </div>

          {/* Bottom Bar: Khutbah Title */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.8rem',
              color: 'rgba(255, 255, 255, 0.92)',
              backgroundColor: 'rgba(212, 175, 55, 0.14)',
              padding: '0.48rem 0.75rem',
              borderRadius: '8px',
              borderLeft: '3px solid var(--color-accent)'
            }}
          >
            <BookOpen size={14} color="var(--color-accent-light)" style={{ flexShrink: 0 }} />
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <strong style={{ color: 'var(--color-accent-light)' }}>Khutbah:</strong>{' '}
              {upcomingFriday.khutbah_title || 'Khutbah Jumaat Masjid Al-Hadhari'}
            </span>
          </div>
        </div>

        {/* Schedule History / Next Weeks */}
        <div>
          <div
            style={{
              fontSize: '0.76rem',
              fontWeight: 700,
              color: 'var(--color-text-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '0.5rem'
            }}
          >
            Senarai Tugasan Mingguan
          </div>
          {fridaySchedules.length === 0 ? (
            <div
              style={{
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                backgroundColor: '#F8FAF9',
                border: '1px solid rgba(0, 0, 0, 0.05)',
                fontSize: '0.84rem',
                color: 'var(--color-text-muted)',
                textAlign: 'center'
              }}
            >
              Jadual mingguan baharu akan dikemaskini oleh pihak pengurusan masjid.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {fridaySchedules.slice(0, 3).map((f) => {
                const isCurrent = f.id === upcomingFriday?.id;
                return (
                  <div
                    key={f.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.6rem 0.85rem',
                      borderRadius: '10px',
                      backgroundColor: isCurrent ? 'var(--color-bg-alt)' : '#F8FAF9',
                      border: isCurrent ? '1px solid rgba(10, 79, 50, 0.2)' : '1px solid rgba(0, 0, 0, 0.05)',
                      fontSize: '0.86rem'
                    }}
                  >
                    <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                      {formatDateDisplay(f.friday_date)}
                    </span>
                    <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                      {f.imam_name || '-'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer note */}
      <div
        style={{
          marginTop: '1rem',
          paddingTop: '0.75rem',
          borderTop: '1px solid rgba(0, 0, 0, 0.06)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.82rem',
          color: 'var(--color-text-muted)'
        }}
      >
        <span>Waktu Solat Jumaat</span>
        <strong style={{ color: 'var(--color-primary-dark)', fontSize: '0.9rem' }}>Setiap Jumaat • 12:20 Tgh Hari</strong>
      </div>
    </div>
  );
};

export default ImamScheduleWidget;
