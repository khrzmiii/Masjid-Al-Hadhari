import React, { useState, useEffect } from 'react';
import { Calendar, UserCheck, BookOpen } from 'lucide-react';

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

const ImamScheduleWidget: React.FC = () => {
  const [fridaySchedules, setFridaySchedules] = useState<FridaySchedule[]>([]);
  const [loading, setLoading] = useState(true);

  const todayISO = formatLocalDateISO(new Date());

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
  const upcomingFriday = sortedFridaysAsc.find((f) => f.friday_date >= todayISO) || fridaySchedules[0] || null;

  const formatDateDisplay = (iso: string) => {
    try {
      const [y, m, d] = iso.split('-').map(Number);
      return new Date(y, m - 1, d).toLocaleDateString('ms-MY', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '18px',
        padding: '1.5rem',
        boxShadow: '0 8px 20px -4px rgba(5, 150, 105, 0.1)',
        border: '2px solid #059669',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%'
      }}
    >
      <div>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.15rem',
            paddingBottom: '0.85rem',
            borderBottom: '1px solid #e2e8f0'
          }}
        >
          <div
            style={{
              backgroundColor: '#ecfdf5',
              color: '#059669',
              padding: '0.6rem',
              borderRadius: '12px',
              border: '1px solid #a7f3d0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <UserCheck size={22} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a', fontWeight: '800' }}>
              Jadual Imam Solat Jumaat
            </h2>
            <p style={{ margin: '0.1rem 0 0', fontSize: '0.8rem', color: '#64748b' }}>
              Senarai petugas Solat Jumaat Masjid Al-Hadhari
            </p>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
            Memuatkan jadual Solat Jumaat...
          </div>
        ) : fridaySchedules.length === 0 ? (
          <div
            style={{
              padding: '2rem 1rem',
              textAlign: 'center',
              backgroundColor: '#f8fafc',
              borderRadius: '12px',
              border: '1px dashed #cbd5e1',
              color: '#64748b',
              fontSize: '0.88rem'
            }}
          >
            Belum ada jadual bertugas Imam Solat Jumaat ditetapkan buat masa ini.
          </div>
        ) : (
          <>
            {/* Featured Upcoming / Latest Friday Card */}
            {upcomingFriday && (
              <div
                style={{
                  background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
                  borderRadius: '14px',
                  padding: '1.15rem',
                  color: 'white',
                  marginBottom: '1rem',
                  boxShadow: '0 4px 12px rgba(4, 120, 87, 0.25)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                    marginBottom: '0.85rem'
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      backgroundColor: 'rgba(255,255,255,0.18)',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '20px',
                      fontSize: '0.73rem',
                      fontWeight: '700'
                    }}
                  >
                    <Calendar size={13} /> Minggu Jumaat
                  </span>
                  <span style={{ fontWeight: '800', fontSize: '0.92rem', color: '#fde68a' }}>
                    {formatDateDisplay(upcomingFriday.friday_date)}
                  </span>
                </div>

                {/* Main Imam Highlight */}
                <div
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.13)',
                    padding: '0.75rem 0.9rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    marginBottom: (upcomingFriday.khatib_name || upcomingFriday.bilal_name || upcomingFriday.khutbah_title) ? '0.65rem' : 0
                  }}
                >
                  <div style={{ fontSize: '0.72rem', color: '#a7f3d0', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                    Imam Solat Jumaat
                  </div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '800', marginTop: '0.15rem', color: 'white' }}>
                    {upcomingFriday.imam_name || '-'}
                  </div>
                </div>

                {/* Khatib & Bilal mini row if present */}
                {(upcomingFriday.khatib_name || upcomingFriday.bilal_name) && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: upcomingFriday.khutbah_title ? '0.65rem' : 0 }}>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '0.55rem 0.75rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.7rem', color: '#a7f3d0', fontWeight: '600' }}>Khatib</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: '700', marginTop: '0.1rem' }}>
                        {upcomingFriday.khatib_name || upcomingFriday.imam_name || '-'}
                      </div>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.1)', padding: '0.55rem 0.75rem', borderRadius: '8px' }}>
                      <div style={{ fontSize: '0.7rem', color: '#a7f3d0', fontWeight: '600' }}>Bilal</div>
                      <div style={{ fontSize: '0.88rem', fontWeight: '700', marginTop: '0.1rem' }}>
                        {upcomingFriday.bilal_name || '-'}
                      </div>
                    </div>
                  </div>
                )}

                {upcomingFriday.khutbah_title && (
                  <div
                    style={{
                      backgroundColor: 'rgba(0,0,0,0.22)',
                      padding: '0.55rem 0.8rem',
                      borderRadius: '8px',
                      borderLeft: '3px solid #fbbf24',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      fontSize: '0.82rem'
                    }}
                  >
                    <BookOpen size={14} color="#fde68a" style={{ flexShrink: 0 }} />
                    <span>
                      <strong style={{ color: '#fde68a' }}>Khutbah:</strong> {upcomingFriday.khutbah_title}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Compact Schedule List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '0.15rem' }}>
                Senarai Jadual Mingguan
              </div>
              {fridaySchedules.slice(0, 4).map((f) => {
                const isFeatured = f.id === upcomingFriday?.id;
                return (
                  <div
                    key={f.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.6rem 0.8rem',
                      borderRadius: '10px',
                      backgroundColor: isFeatured ? '#ecfdf5' : '#f8fafc',
                      border: isFeatured ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
                      fontSize: '0.84rem'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: '700', color: '#0f172a' }}>
                        {formatDateDisplay(f.friday_date)}
                      </div>
                      {f.khutbah_title && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                          {f.khutbah_title}
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: '700', color: '#059669' }}>
                        {f.imam_name || '-'}
                      </div>
                      {f.bilal_name && (
                        <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                          Bilal: {f.bilal_name}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ImamScheduleWidget;
