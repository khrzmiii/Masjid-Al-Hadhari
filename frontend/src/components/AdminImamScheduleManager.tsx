import React, { useState, useEffect } from 'react';
import {
  Calendar,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  Copy,
  Save,
  Plus,
  Edit2,
  Trash2,
  BookOpen,
  Clock,
  Wallet,
  CheckCircle
} from 'lucide-react';

interface DailyScheduleRow {
  schedule_date: string;
  subuh_imam: string;
  zohor_imam: string;
  asar_imam: string;
  maghrib_imam: string;
  isyak_imam: string;
  notes: string;
}

interface FridayScheduleRow {
  id?: string;
  friday_date: string;
  khatib_name: string;
  imam_name: string;
  bilal_name: string;
  khutbah_title: string;
  updated_by?: string;
}

interface StaffSuggestion {
  id: string;
  name: string;
  role: string;
}

interface TabungWeek {
  friday_date: string;
  cash_amount: number;
  online_amount: number;
  total_amount: number;
  transaction_count: number;
}

interface Props {
  canEdit: boolean;
  onNavigateFinance?: () => void;
}

const formatLocalDateISO = (d: Date): string => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getMondayOfWeek = (d: Date): Date => {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = copy.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diff);
  return copy;
};

const getNextFridayISO = (): string => {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..5=Fri..6=Sat
  const diff = (5 - day + 7) % 7;
  const fri = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  return formatLocalDateISO(fri);
};

const DAY_NAMES_MS = ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'];

const AdminImamScheduleManager: React.FC<Props> = ({ canEdit, onNavigateFinance }) => {
  const [subTab, setSubTab] = useState<'daily' | 'friday' | 'tabung'>('daily');
  const [allDailySchedules, setAllDailySchedules] = useState<DailyScheduleRow[]>([]);
  const [fridaySchedules, setFridaySchedules] = useState<FridayScheduleRow[]>([]);
  const [staffSuggestions, setStaffSuggestions] = useState<StaffSuggestion[]>([]);
  const [tabungWeeks, setTabungWeeks] = useState<TabungWeek[]>([]);
  const [tabungOverallTotal, setTabungOverallTotal] = useState<number>(0);

  const [weekMonday, setWeekMonday] = useState<Date>(() => getMondayOfWeek(new Date()));
  const [weekFormRows, setWeekFormRows] = useState<DailyScheduleRow[]>([]);
  const [savingDaily, setSavingDaily] = useState(false);

  const [fridayForm, setFridayForm] = useState<FridayScheduleRow>({
    friday_date: getNextFridayISO(),
    khatib_name: '',
    imam_name: '',
    bilal_name: '',
    khutbah_title: ''
  });
  const [editingFridayId, setEditingFridayId] = useState<string | null>(null);
  const [savingFriday, setSavingFriday] = useState(false);

  const todayISO = formatLocalDateISO(new Date());

  const fetchAllData = async () => {
    try {
      const [schedRes, tabungRes] = await Promise.all([
        fetch('/api/v1/public/imam-schedules'),
        fetch('/api/v1/public/tabung-jumaat')
      ]);

      if (schedRes.ok) {
        const json = await schedRes.json();
        setAllDailySchedules(json.dailySchedules || []);
        setFridaySchedules(json.fridaySchedules || []);
        setStaffSuggestions(json.staffSuggestions || []);
      }

      if (tabungRes.ok) {
        const tJson = await tabungRes.json();
        setTabungWeeks(tJson.weeks || []);
        setTabungOverallTotal(Number(tJson.overall_total || 0));
      }
    } catch (err) {
      console.error('Failed to fetch schedule data:', err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Build 7-day form rows whenever weekMonday or allDailySchedules changes
  useEffect(() => {
    const rows: DailyScheduleRow[] = Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(weekMonday.getFullYear(), weekMonday.getMonth(), weekMonday.getDate() + i);
      const iso = formatLocalDateISO(dt);
      const existing = allDailySchedules.find((s) => s.schedule_date === iso);
      return {
        schedule_date: iso,
        subuh_imam: existing?.subuh_imam || '',
        zohor_imam: existing?.zohor_imam || '',
        asar_imam: existing?.asar_imam || '',
        maghrib_imam: existing?.maghrib_imam || '',
        isyak_imam: existing?.isyak_imam || '',
        notes: existing?.notes || ''
      };
    });
    setWeekFormRows(rows);
  }, [weekMonday, allDailySchedules]);

  const handleDailyCellChange = (index: number, field: keyof DailyScheduleRow, value: string) => {
    setWeekFormRows((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleCopyFromPreviousWeek = () => {
    const copied = weekFormRows.map((row, i) => {
      const prevDt = new Date(weekMonday.getFullYear(), weekMonday.getMonth(), weekMonday.getDate() + i - 7);
      const prevIso = formatLocalDateISO(prevDt);
      const prevSched = allDailySchedules.find((s) => s.schedule_date === prevIso);
      if (!prevSched) return row;
      return {
        ...row,
        subuh_imam: prevSched.subuh_imam || row.subuh_imam,
        zohor_imam: prevSched.zohor_imam || row.zohor_imam,
        asar_imam: prevSched.asar_imam || row.asar_imam,
        maghrib_imam: prevSched.maghrib_imam || row.maghrib_imam,
        isyak_imam: prevSched.isyak_imam || row.isyak_imam,
        notes: prevSched.notes || row.notes
      };
    });
    setWeekFormRows(copied);
  };

  const handleApplyImamToWholeDay = (index: number, imamName: string) => {
    if (!imamName) return;
    setWeekFormRows((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        subuh_imam: imamName,
        zohor_imam: imamName,
        asar_imam: imamName,
        maghrib_imam: imamName,
        isyak_imam: imamName
      };
      return copy;
    });
  };

  const handleSaveWeeklyDailySchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingDaily(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/v1/admin/imam-schedules/daily', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ schedules: weekFormRows })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert('Jadual bertugas imam mingguan berjaya disimpan!');
        fetchAllData();
      } else {
        alert(data.error || 'Gagal menyimpan jadual bertugas.');
      }
    } catch (err) {
      alert('Ralat pelayan semasa menyimpan jadual.');
    } finally {
      setSavingDaily(false);
    }
  };

  const handleSaveFridaySchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fridayForm.friday_date) {
      alert('Sila pilih tarikh Jumaat.');
      return;
    }
    setSavingFriday(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch('/api/v1/admin/imam-schedules/friday', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...fridayForm,
          id: editingFridayId || undefined
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(editingFridayId ? 'Penugasan Solat Jumaat berjaya dikemaskini!' : 'Penugasan Solat Jumaat berjaya disimpan!');
        setEditingFridayId(null);
        setFridayForm({
          friday_date: getNextFridayISO(),
          khatib_name: '',
          imam_name: '',
          bilal_name: '',
          khutbah_title: ''
        });
        fetchAllData();
      } else {
        alert(data.error || 'Gagal menyimpan penugasan Solat Jumaat.');
      }
    } catch (err) {
      alert('Ralat pelayan.');
    } finally {
      setSavingFriday(false);
    }
  };

  const handleEditFridayClick = (f: FridayScheduleRow) => {
    setEditingFridayId(f.id || null);
    setFridayForm({
      friday_date: f.friday_date,
      khatib_name: f.khatib_name || '',
      imam_name: f.imam_name || '',
      bilal_name: f.bilal_name || '',
      khutbah_title: f.khutbah_title || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteFriday = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('Adakah anda pasti mahu memadam rekod penugasan Solat Jumaat ini?')) return;
    try {
      const token = localStorage.getItem('adminToken');
      const res = await fetch(`/api/v1/admin/imam-schedules/friday/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAllData();
      } else {
        alert('Gagal memadam rekod.');
      }
    } catch {
      alert('Ralat pelayan.');
    }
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

  // Build unique autocomplete name suggestions
  const uniqueNames = Array.from(
    new Set([
      ...staffSuggestions.map((s) => s.name),
      ...allDailySchedules.flatMap((s) => [s.subuh_imam, s.zohor_imam, s.asar_imam, s.maghrib_imam, s.isyak_imam]),
      ...fridaySchedules.flatMap((f) => [f.khatib_name, f.imam_name, f.bilal_name])
    ].filter(Boolean))
  );

  return (
    <div className="card-container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <datalist id="imam-staff-suggestions">
        {uniqueNames.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      {/* Sub-navigation Bar */}
      <div
        style={{
          backgroundColor: 'white',
          padding: '1rem 1.5rem',
          borderRadius: '14px',
          border: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <UserCheck size={22} color="#059669" />
          <span style={{ fontWeight: '700', color: '#0f172a', fontSize: '1.05rem' }}>
            Modul Pengurusan Jadual Imam, Solat Jumaat & Tabung Jumaat
          </span>
        </div>

        <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '0.3rem', borderRadius: '10px', gap: '0.3rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setSubTab('daily')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.85rem',
              backgroundColor: subTab === 'daily' ? '#059669' : 'transparent',
              color: subTab === 'daily' ? 'white' : '#475569',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <Clock size={15} /> Jadual Solat Harian (5 Waktu)
          </button>

          <button
            type="button"
            onClick={() => setSubTab('friday')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.85rem',
              backgroundColor: subTab === 'friday' ? '#059669' : 'transparent',
              color: subTab === 'friday' ? 'white' : '#475569',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <BookOpen size={15} /> Penugasan Solat Jumaat
          </button>

          <button
            type="button"
            onClick={() => setSubTab('tabung')}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.85rem',
              backgroundColor: subTab === 'tabung' ? '#059669' : 'transparent',
              color: subTab === 'tabung' ? 'white' : '#475569',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
          >
            <Wallet size={15} /> Laporan Tabung Jumaat Mingguan
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: JADUAL SOLAT HARIAN (5 WAKTU) */}
      {subTab === 'daily' && (
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '14px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.08)', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.25rem' }}>
                Jadual Bertugas Imam Solat Harian (Isnin – Ahad)
              </h3>
              <p style={{ margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                Tetapkan nama Imam bertugas bagi setiap waktu solat fardhu. Anda boleh memilih nama daripada cadangan atau menaip nama bebas.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setWeekMonday((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7))}
                style={{ padding: '0.45rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
              >
                <ChevronLeft size={16} /> Minggu Sebelum
              </button>
              <button
                type="button"
                onClick={() => setWeekMonday(getMondayOfWeek(new Date()))}
                style={{ padding: '0.45rem 0.85rem', borderRadius: '8px', border: '1px solid #059669', backgroundColor: '#ecfdf5', color: '#059669', cursor: 'pointer', fontWeight: '600' }}
              >
                Minggu Ini
              </button>
              <button
                type="button"
                onClick={() => setWeekMonday((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7))}
                style={{ padding: '0.45rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white', cursor: 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
              >
                Minggu Depan <ChevronRight size={16} />
              </button>
              <input
                type="date"
                title="Lompat ke tarikh"
                value={formatLocalDateISO(weekMonday)}
                onChange={(e) => {
                  if (e.target.value) {
                    const [y, m, d] = e.target.value.split('-').map(Number);
                    setWeekMonday(getMondayOfWeek(new Date(y, m - 1, d)));
                  }
                }}
                style={{ padding: '0.4rem 0.65rem', borderRadius: '8px', border: '1px solid #cbd5e1', color: '#334155', fontWeight: '500' }}
              />
            </div>
          </div>

          {canEdit && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem', padding: '0.75rem 1rem', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.88rem', fontWeight: '600', color: '#334155' }}>
                Minggu Dipilih: <strong>{weekFormRows[0] ? formatDateDisplay(weekFormRows[0].schedule_date) : ''}</strong> hingga <strong>{weekFormRows[6] ? formatDateDisplay(weekFormRows[6].schedule_date) : ''}</strong>
              </span>
              <button
                type="button"
                onClick={handleCopyFromPreviousWeek}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: '8px',
                  border: '1px solid #0284c7',
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  fontWeight: '600',
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                <Copy size={15} /> Salin Jadual Dari Minggu Sebelumnya
              </button>
            </div>
          )}

          <form onSubmit={handleSaveWeeklyDailySchedule}>
            <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '820px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '0.85rem 0.75rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', width: '150px' }}>Hari & Tarikh</th>
                    <th style={{ padding: '0.85rem 0.5rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Subuh</th>
                    <th style={{ padding: '0.85rem 0.5rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Zohor</th>
                    <th style={{ padding: '0.85rem 0.5rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Asar</th>
                    <th style={{ padding: '0.85rem 0.5rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Maghrib</th>
                    <th style={{ padding: '0.85rem 0.5rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Isyak</th>
                    {canEdit && (
                      <th style={{ padding: '0.85rem 0.5rem', textAlign: 'center', color: '#475569', fontSize: '0.8rem', width: '110px' }}>Set Semua Waktu</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {weekFormRows.map((row, idx) => {
                    const isToday = row.schedule_date === todayISO;
                    return (
                      <tr
                        key={row.schedule_date}
                        style={{
                          backgroundColor: isToday ? '#ecfdf5' : idx % 2 === 0 ? 'white' : '#f8fafc',
                          borderBottom: '1px solid #e2e8f0'
                        }}
                      >
                        <td style={{ padding: '0.75rem' }}>
                          <div style={{ fontWeight: '700', color: isToday ? '#047857' : '#0f172a', fontSize: '0.9rem' }}>
                            {DAY_NAMES_MS[idx]}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                            {formatDateDisplay(row.schedule_date)}
                          </div>
                        </td>
                        {(['subuh_imam', 'zohor_imam', 'asar_imam', 'maghrib_imam', 'isyak_imam'] as const).map((field) => (
                          <td key={field} style={{ padding: '0.5rem' }}>
                            <input
                              type="text"
                              list="imam-staff-suggestions"
                              disabled={!canEdit}
                              placeholder="Nama Imam..."
                              value={row[field]}
                              onChange={(e) => handleDailyCellChange(idx, field, e.target.value)}
                              style={{
                                width: '100%',
                                padding: '0.55rem 0.65rem',
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                fontSize: '0.85rem',
                                backgroundColor: canEdit ? 'white' : '#f1f5f9'
                              }}
                            />
                          </td>
                        ))}
                        {canEdit && (
                          <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                            <button
                              type="button"
                              title="Salin Imam Subuh ke semua waktu hari ini"
                              onClick={() => handleApplyImamToWholeDay(idx, row.subuh_imam)}
                              style={{
                                padding: '0.4rem 0.6rem',
                                fontSize: '0.75rem',
                                borderRadius: '6px',
                                border: '1px solid #cbd5e1',
                                backgroundColor: '#f8fafc',
                                color: '#334155',
                                cursor: 'pointer',
                                fontWeight: '600'
                              }}
                            >
                              Sama Subuh
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {canEdit && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.25rem' }}>
                <button
                  type="submit"
                  disabled={savingDaily}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.75rem 1.75rem',
                    backgroundColor: '#059669',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: '700',
                    fontSize: '0.95rem',
                    cursor: savingDaily ? 'not-allowed' : 'pointer',
                    boxShadow: '0 4px 6px -1px rgba(5, 150, 105, 0.25)'
                  }}
                >
                  <Save size={18} />
                  <span>{savingDaily ? 'Menyimpan...' : 'Simpan Jadual Mingguan'}</span>
                </button>
              </div>
            )}
          </form>
        </div>
      )}

      {/* SUB-TAB 2: PENUGASAN SOLAT JUMAAT */}
      {subTab === 'friday' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {canEdit && (
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '14px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.08)', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0, marginBottom: '1.25rem', color: '#0f172a' }}>
                {editingFridayId ? 'Kemaskini Penugasan Solat Jumaat' : 'Tambah Penugasan Solat Jumaat Baharu'}
              </h3>

              <form onSubmit={handleSaveFridaySchedule} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Tarikh Jumaat</label>
                  <input
                    required
                    type="date"
                    value={fridayForm.friday_date}
                    onChange={(e) => setFridayForm({ ...fridayForm, friday_date: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Nama Khatib</label>
                  <input
                    required
                    type="text"
                    list="imam-staff-suggestions"
                    placeholder="Masukkan nama Khatib..."
                    value={fridayForm.khatib_name}
                    onChange={(e) => setFridayForm({ ...fridayForm, khatib_name: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Nama Imam</label>
                  <input
                    required
                    type="text"
                    list="imam-staff-suggestions"
                    placeholder="Masukkan nama Imam..."
                    value={fridayForm.imam_name}
                    onChange={(e) => setFridayForm({ ...fridayForm, imam_name: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Nama Bilal</label>
                  <input
                    required
                    type="text"
                    list="imam-staff-suggestions"
                    placeholder="Masukkan nama Bilal..."
                    value={fridayForm.bilal_name}
                    onChange={(e) => setFridayForm({ ...fridayForm, bilal_name: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Tajuk Khutbah / Catatan (Pilihan)</label>
                  <input
                    type="text"
                    placeholder="Contoh: Mensyukuri Nikmat Ukhuwah Islamiah..."
                    value={fridayForm.khutbah_title}
                    onChange={(e) => setFridayForm({ ...fridayForm, khutbah_title: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  {editingFridayId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingFridayId(null);
                        setFridayForm({
                          friday_date: getNextFridayISO(),
                          khatib_name: '',
                          imam_name: '',
                          bilal_name: '',
                          khutbah_title: ''
                        });
                      }}
                      style={{ padding: '0.7rem 1.4rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#475569', fontWeight: '600', cursor: 'pointer' }}
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={savingFriday}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      padding: '0.75rem 1.75rem',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: '#059669',
                      color: 'white',
                      fontWeight: '700',
                      cursor: savingFriday ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <Save size={18} />
                    <span>{savingFriday ? 'Menyimpan...' : editingFridayId ? 'Kemaskini Penugasan' : 'Simpan Penugasan Jumaat'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Friday Schedules Table */}
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '14px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.08)', border: '1px solid #e2e8f0' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1.25rem', color: '#0f172a' }}>
              Senarai Penugasan Solat Jumaat ({fridaySchedules.length})
            </h3>

            {fridaySchedules.length === 0 ? (
              <p style={{ color: '#64748b' }}>Tiada rekod penugasan Solat Jumaat ditemui.</p>
            ) : (
              <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '680px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Tarikh Jumaat</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Khatib</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Imam</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Bilal</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Tajuk Khutbah</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Dikemaskini Oleh</th>
                      {canEdit && (
                        <th style={{ padding: '0.85rem 1rem', textAlign: 'center', color: '#475569', fontSize: '0.85rem' }}>Tindakan</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {fridaySchedules.map((f, idx) => (
                      <tr key={f.id || f.friday_date} style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>
                          {formatDateDisplay(f.friday_date)}
                        </td>
                        <td style={{ padding: '0.85rem 1rem', color: '#1e293b', fontWeight: '600' }}>{f.khatib_name || '-'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#1e293b', fontWeight: '600' }}>{f.imam_name || '-'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#1e293b', fontWeight: '600' }}>{f.bilal_name || '-'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#64748b', fontSize: '0.9rem' }}>{f.khutbah_title || '-'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#64748b', fontSize: '0.85rem' }}>{f.updated_by || '-'}</td>
                        {canEdit && (
                          <td style={{ padding: '0.85rem 1rem', textAlign: 'center' }}>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                              <button
                                type="button"
                                onClick={() => handleEditFridayClick(f)}
                                style={{ backgroundColor: '#eab308', color: 'white', border: 'none', padding: '0.4rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem' }}
                              >
                                Sunting
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteFriday(f.id)}
                                style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '0.4rem 0.75rem', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '0.8rem' }}
                              >
                                Padam
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: RINGKASAN KUTIPAN TABUNG JUMAAT MINGGUAN */}
      {subTab === 'tabung' && (
        <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '14px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.08)', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.25rem' }}>
                Ringkasan Kutipan Tabung Jumaat Setiap Minggu
              </h3>
              <p style={{ margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                Data ini dijana secara automatik daripada transaksi kewangan berkategori <strong>"Tabung Jumaat"</strong> dan dipaparkan di Laman Utama.
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ backgroundColor: '#ecfdf5', color: '#065f46', padding: '0.5rem 1rem', borderRadius: '10px', fontWeight: '700', border: '1px solid #a7f3d0' }}>
                Jumlah Terkumpul: RM {tabungOverallTotal.toFixed(2)}
              </div>
              {onNavigateFinance && (
                <button
                  type="button"
                  onClick={onNavigateFinance}
                  style={{
                    padding: '0.55rem 1rem',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#059669',
                    color: 'white',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem'
                  }}
                >
                  <Plus size={16} /> Rekod Transaksi Tabung Jumaat
                </button>
              )}
            </div>
          </div>

          {tabungWeeks.length === 0 ? (
            <p style={{ color: '#64748b' }}>Tiada transaksi berkategori "Tabung Jumaat" direkodkan lagi.</p>
          ) : (
            <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569' }}>Minggu (Tarikh Jumaat)</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'center', color: '#475569' }}>Bil. Transaksi</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#475569' }}>Kutipan Tunai (RM)</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#475569' }}>Online / QR (RM)</th>
                    <th style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#475569' }}>Jumlah Mingguan (RM)</th>
                  </tr>
                </thead>
                <tbody>
                  {tabungWeeks.map((w, idx) => (
                    <tr key={w.friday_date} style={{ backgroundColor: idx % 2 === 0 ? 'white' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a' }}>
                        Jumaat, {formatDateDisplay(w.friday_date)}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'center', color: '#64748b' }}>
                        {w.transaction_count} rekod
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right', fontWeight: '600', color: '#334155' }}>
                        {w.cash_amount.toFixed(2)}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right', fontWeight: '600', color: '#2563eb' }}>
                        {w.online_amount.toFixed(2)}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right', fontWeight: '800', color: '#059669' }}>
                        RM {w.total_amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AdminImamScheduleManager;
