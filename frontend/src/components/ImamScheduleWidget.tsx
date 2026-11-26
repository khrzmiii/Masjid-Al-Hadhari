import React, { useState, useEffect } from 'react';
import { Calendar, UserCheck, ChevronLeft, ChevronRight, BookOpen, Users, Clock } from 'lucide-react';

interface DailySchedule {
  id?: string;
  schedule_date: string;
  subuh_imam?: string;
  zohor_imam?: string;
  asar_imam?: string;
  maghrib_imam?: string;
  isyak_imam?: string;
  notes?: string;
}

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

const getMondayOfWeek = (d: Date): Date => {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = copy.getDay(); // 0=Sun, 1=Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
};

const DAY_NAMES_MS = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];

const ImamScheduleWidget: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'daily' | 'friday'>('daily');
  const [dailySchedules, setDailySchedules] = useState<DailySchedule[]>([]);
  const [fridaySchedules, setFridaySchedules] = useState<FridaySchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekMonday, setWeekMonday] = useState<Date>(() => getMondayOfWeek(new Date()));

  const todayISO = formatLocalDateISO(new Date());

  useEffect(() => {
    fetch('/api/v1/public/imam-schedules')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setDailySchedules(json.dailySchedules || []);
          setFridaySchedules(json.fridaySchedules || []);
        }
      })
      .catch((err) => console.error('Failed to load imam schedules:', err))
      .finally(() => setLoading(false));
  }, []);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(weekMonday.getFullYear(), weekMonday.getMonth(), weekMonday.getDate() + i);
    const iso = formatLocalDateISO(dt);
    const found = dailySchedules.find((s) => s.schedule_date === iso);
    return {
      dayName: DAY_NAMES_MS[i],
      dateObj: dt,
      iso,
      isToday: iso === todayISO,
      schedule: found
    };
  });

  const todaySchedule = dailySchedules.find((s) => s.schedule_date === todayISO);

  // Find featured Friday (next upcoming Friday or most recent Friday)
  const sortedFridaysAsc = [...fridaySchedules].sort((a, b) => a.friday_date.localeCompare(b.friday_date));
  const upcomingFriday = sortedFridaysAsc.find((f) => f.friday_date >= todayISO) || fridaySchedules[0] || null;

  const changeWeek = (offsetWeeks: number) => {
    setWeekMonday((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + offsetWeeks * 7));
  };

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
        borderRadius: '16px',
        padding: '1.75rem',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
        border: '1px solid #e2e8f0'
      }}
    >
      {/* Header & Mode Switcher */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem',
          borderBottom: '1px solid #f1f5f9',
          paddingBottom: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              backgroundColor: '#ecfdf5',
              color: '#059669',
              padding: '0.65rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <UserCheck size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#0f172a', fontWeight: '700' }}>
              Jadual Bertugas Imam & Solat Jumaat
            </h2>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
              Senarai tugasan imam solat fardhu harian & pegawai solat Jumaat
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            backgroundColor: '#f1f5f9',
            padding: '0.25rem',
            borderRadius: '10px',
            gap: '0.25rem'
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('daily')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.85rem',
              backgroundColor: activeTab === 'daily' ? '#059669' : 'transparent',
              color: activeTab === 'daily' ? 'white' : '#475569',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <Clock size={15} />
            <span>Solat Harian (5 Waktu)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('friday')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.85rem',
              backgroundColor: activeTab === 'friday' ? '#059669' : 'transparent',
              color: activeTab === 'friday' ? 'white' : '#475569',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <BookOpen size={15} />
            <span>Penugasan Solat Jumaat</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
          Memuatkan jadual bertugas...
        </div>
      ) : activeTab === 'daily' ? (
        <div>
          {/* Today's Imam Highlight Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
              borderRadius: '12px',
              padding: '1.25rem 1.5rem',
              color: 'white',
              marginBottom: '1.5rem'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.5rem',
                marginBottom: '0.85rem'
              }}
            >
              <span style={{ fontWeight: '700', fontSize: '0.95rem', color: '#a7f3d0', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Calendar size={16} /> Imam Bertugas Hari Ini ({formatDateDisplay(todayISO)})
              </span>
              {todaySchedule?.notes && (
                <span style={{ fontSize: '0.8rem', backgroundColor: 'rgba(255,255,255,0.15)', padding: '0.2rem 0.6rem', borderRadius: '6px' }}>
                  Catatan: {todaySchedule.notes}
                </span>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
                gap: '0.75rem'
              }}
            >
              {[
                { label: 'Subuh', val: todaySchedule?.subuh_imam },
                { label: 'Zohor', val: todaySchedule?.zohor_imam },
                { label: 'Asar', val: todaySchedule?.asar_imam },
                { label: 'Maghrib', val: todaySchedule?.maghrib_imam },
                { label: 'Isyak', val: todaySchedule?.isyak_imam }
              ].map((p) => (
                <div
                  key={p.label}
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    borderRadius: '8px',
                    padding: '0.65rem 0.85rem',
                    border: '1px solid rgba(255, 255, 255, 0.15)'
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: '#a7f3d0', fontWeight: '600', textTransform: 'uppercase' }}>
                    {p.label}
                  </div>
                  <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.2rem', color: 'white' }}>
                    {p.val || '-'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Week Navigation */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem'
            }}
          >
            <div style={{ fontWeight: '700', color: '#1e293b', fontSize: '0.95rem' }}>
              Minggu: {formatDateDisplay(weekDays[0].iso)} – {formatDateDisplay(weekDays[6].iso)}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => changeWeek(-1)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: 'white',
                  color: '#334155',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: '600'
                }}
              >
                <ChevronLeft size={16} /> Minggu Sebelum
              </button>
              <button
                type="button"
                onClick={() => setWeekMonday(getMondayOfWeek(new Date()))}
                style={{
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #059669',
                  backgroundColor: '#ecfdf5',
                  color: '#059669',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: '600'
                }}
              >
                Minggu Ini
              </button>
              <button
                type="button"
                onClick={() => changeWeek(1)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: 'white',
                  color: '#334155',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: '600'
                }}
              >
                Minggu Depan <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Weekly Schedule Table */}
          <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '640px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Hari & Tarikh</th>
                  <th style={{ padding: '0.85rem 0.75rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Subuh</th>
                  <th style={{ padding: '0.85rem 0.75rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Zohor</th>
                  <th style={{ padding: '0.85rem 0.75rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Asar</th>
                  <th style={{ padding: '0.85rem 0.75rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Maghrib</th>
                  <th style={{ padding: '0.85rem 0.75rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Isyak</th>
                </tr>
              </thead>
              <tbody>
                {weekDays.map((wd, idx) => (
                  <tr
                    key={wd.iso}
                    style={{
                      backgroundColor: wd.isToday ? '#ecfdf5' : idx % 2 === 0 ? 'white' : '#f8fafc',
                      borderBottom: '1px solid #e2e8f0'
                    }}
                  >
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: '700', color: wd.isToday ? '#047857' : '#0f172a', fontSize: '0.9rem' }}>
                          {wd.dayName}
                        </span>
                        {wd.isToday && (
                          <span style={{ backgroundColor: '#059669', color: 'white', fontSize: '0.7rem', padding: '0.1rem 0.45rem', borderRadius: '10px', fontWeight: '700' }}>
                            Hari Ini
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {formatDateDisplay(wd.iso)}
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: '#1e293b', fontWeight: wd.schedule?.subuh_imam ? '600' : '400', fontSize: '0.88rem' }}>
                      {wd.schedule?.subuh_imam || <span style={{ color: '#94a3b8' }}>-</span>}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: '#1e293b', fontWeight: wd.schedule?.zohor_imam ? '600' : '400', fontSize: '0.88rem' }}>
                      {wd.schedule?.zohor_imam || <span style={{ color: '#94a3b8' }}>-</span>}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: '#1e293b', fontWeight: wd.schedule?.asar_imam ? '600' : '400', fontSize: '0.88rem' }}>
                      {wd.schedule?.asar_imam || <span style={{ color: '#94a3b8' }}>-</span>}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: '#1e293b', fontWeight: wd.schedule?.maghrib_imam ? '600' : '400', fontSize: '0.88rem' }}>
                      {wd.schedule?.maghrib_imam || <span style={{ color: '#94a3b8' }}>-</span>}
                    </td>
                    <td style={{ padding: '0.85rem 0.75rem', color: '#1e293b', fontWeight: wd.schedule?.isyak_imam ? '600' : '400', fontSize: '0.88rem' }}>
                      {wd.schedule?.isyak_imam || <span style={{ color: '#94a3b8' }}>-</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Tab 2: Penugasan Solat Jumaat */
        <div>
          {fridaySchedules.length === 0 ? (
            <div style={{ padding: '2.5rem', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', color: '#64748b' }}>
              Tiada rekod penugasan Solat Jumaat dijadualkan buat masa ini.
            </div>
          ) : (
            <>
              {upcomingFriday && (
                <div
                  style={{
                    background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
                    borderRadius: '14px',
                    padding: '1.5rem',
                    color: 'white',
                    marginBottom: '1.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                    <span style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '700' }}>
                      Penugasan Solat Jumaat Terkini / Akan Datang
                    </span>
                    <span style={{ fontWeight: '700', fontSize: '1rem', color: '#fde68a' }}>
                      Jumaat, {formatDateDisplay(upcomingFriday.friday_date)}
                    </span>
                  </div>

                  {upcomingFriday.khutbah_title && (
                    <div style={{ marginBottom: '1rem', backgroundColor: 'rgba(0,0,0,0.2)', padding: '0.75rem 1rem', borderRadius: '8px', borderLeft: '4px solid #fbbf24' }}>
                      <div style={{ fontSize: '0.75rem', color: '#fde68a', fontWeight: '600', textTransform: 'uppercase' }}>Tajuk Khutbah</div>
                      <div style={{ fontSize: '1.05rem', fontWeight: '700', marginTop: '0.15rem' }}>{upcomingFriday.khutbah_title}</div>
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.12)', padding: '1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <div style={{ fontSize: '0.78rem', color: '#a7f3d0', fontWeight: '600', textTransform: 'uppercase' }}>Khatib</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '700', marginTop: '0.25rem' }}>{upcomingFriday.khatib_name || '-'}</div>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.12)', padding: '1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <div style={{ fontSize: '0.78rem', color: '#a7f3d0', fontWeight: '600', textTransform: 'uppercase' }}>Imam</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '700', marginTop: '0.25rem' }}>{upcomingFriday.imam_name || '-'}</div>
                    </div>
                    <div style={{ backgroundColor: 'rgba(255,255,255,0.12)', padding: '1rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)' }}>
                      <div style={{ fontSize: '0.78rem', color: '#a7f3d0', fontWeight: '600', textTransform: 'uppercase' }}>Bilal</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: '700', marginTop: '0.25rem' }}>{upcomingFriday.bilal_name || '-'}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Full Friday Schedule List */}
              <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '580px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Tarikh Jumaat</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Khatib</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Imam</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Bilal</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Tajuk Khutbah / Catatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fridaySchedules.slice(0, 8).map((f, idx) => (
                      <tr
                        key={f.id}
                        style={{
                          backgroundColor: f.id === upcomingFriday?.id ? '#ecfdf5' : idx % 2 === 0 ? 'white' : '#f8fafc',
                          borderBottom: '1px solid #e2e8f0'
                        }}
                      >
                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a', fontSize: '0.9rem' }}>
                          {formatDateDisplay(f.friday_date)}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#1e293b', fontWeight: '600', fontSize: '0.9rem' }}>
                          {f.khatib_name || '-'}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#1e293b', fontWeight: '600', fontSize: '0.9rem' }}>
                          {f.imam_name || '-'}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#1e293b', fontWeight: '600', fontSize: '0.9rem' }}>
                          {f.bilal_name || '-'}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#64748b', fontSize: '0.85rem' }}>
                          {f.khutbah_title || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default ImamScheduleWidget;
