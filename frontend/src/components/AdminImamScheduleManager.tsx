import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Save,
  Plus,
  BookOpen,
  Wallet
} from 'lucide-react';

interface FridayScheduleRow {
  id?: string;
  friday_date: string;
  khatib_name: string;
  imam_name: string;
  bilal_name: string;
  khutbah_title: string;
  updated_by?: string;
}

interface ImamUser {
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

const getNextFridayISO = (): string => {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..5=Fri..6=Sat
  const diff = (5 - day + 7) % 7;
  const fri = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  return formatLocalDateISO(fri);
};

const formatRoleLabel = (role: string) => {
  if (role === 'imam_kariah') return 'Imam Kariah';
  if (role === 'imam_rawatib') return 'Imam Rawatib';
  return role.replace(/_/g, ' ');
};

const AdminImamScheduleManager: React.FC<Props> = ({ canEdit, onNavigateFinance }) => {
  const [subTab, setSubTab] = useState<'friday' | 'tabung'>('friday');
  const [fridaySchedules, setFridaySchedules] = useState<FridayScheduleRow[]>([]);
  const [imamUsers, setImamUsers] = useState<ImamUser[]>([]);
  const [tabungWeeks, setTabungWeeks] = useState<TabungWeek[]>([]);
  const [tabungOverallTotal, setTabungOverallTotal] = useState<number>(0);

  // Imam selection mode: either a registered Imam's name or '__custom__' for external Imam
  const [imamSelectMode, setImamSelectMode] = useState<string>('');
  const [customImamName, setCustomImamName] = useState<string>('');

  // Khatib selection mode: '__same__' (same as Imam), a registered Imam's name, or '__custom__'
  const [khatibSelectMode, setKhatibSelectMode] = useState<string>('__same__');
  const [customKhatibName, setCustomKhatibName] = useState<string>('');

  const [fridayForm, setFridayForm] = useState<{
    friday_date: string;
    bilal_name: string;
    khutbah_title: string;
  }>({
    friday_date: getNextFridayISO(),
    bilal_name: '',
    khutbah_title: ''
  });

  const [editingFridayId, setEditingFridayId] = useState<string | null>(null);
  const [savingFriday, setSavingFriday] = useState(false);

  const fetchAllData = async () => {
    try {
      const [schedRes, tabungRes] = await Promise.all([
        fetch('/api/v1/public/imam-schedules'),
        fetch('/api/v1/public/tabung-jumaat')
      ]);

      if (schedRes.ok) {
        const json = await schedRes.json();
        setFridaySchedules(json.fridaySchedules || []);
        const imams: ImamUser[] = (json.staffSuggestions || []).filter(
          (u: ImamUser) => u.role === 'imam_kariah' || u.role === 'imam_rawatib' || u.role?.startsWith('imam')
        );
        setImamUsers(imams);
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

  const resetFridayForm = () => {
    setEditingFridayId(null);
    setImamSelectMode('');
    setCustomImamName('');
    setKhatibSelectMode('__same__');
    setCustomKhatibName('');
    setFridayForm({
      friday_date: getNextFridayISO(),
      bilal_name: '',
      khutbah_title: ''
    });
  };

  const handleSaveFridaySchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fridayForm.friday_date) {
      alert('Sila pilih tarikh Solat Jumaat.');
      return;
    }

    const finalImamName =
      imamSelectMode === '__custom__' ? customImamName.trim() : imamSelectMode.trim();

    if (!finalImamName) {
      alert('Sila pilih Imam daripada senarai atau taip nama Imam jemputan luar.');
      return;
    }

    const finalKhatibName =
      khatibSelectMode === '__same__'
        ? finalImamName
        : khatibSelectMode === '__custom__'
        ? customKhatibName.trim()
        : khatibSelectMode.trim();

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
          id: editingFridayId || undefined,
          friday_date: fridayForm.friday_date,
          imam_name: finalImamName,
          khatib_name: finalKhatibName || finalImamName,
          bilal_name: fridayForm.bilal_name.trim(),
          khutbah_title: fridayForm.khutbah_title.trim()
        })
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(editingFridayId ? 'Jadual Imam Solat Jumaat berjaya dikemaskini!' : 'Jadual Imam Solat Jumaat berjaya disimpan!');
        resetFridayForm();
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
    const isRegisteredImam = imamUsers.some((u) => u.name === f.imam_name);
    if (isRegisteredImam) {
      setImamSelectMode(f.imam_name || '');
      setCustomImamName('');
    } else {
      setImamSelectMode('__custom__');
      setCustomImamName(f.imam_name || '');
    }

    if (!f.khatib_name || f.khatib_name === f.imam_name) {
      setKhatibSelectMode('__same__');
      setCustomKhatibName('');
    } else if (imamUsers.some((u) => u.name === f.khatib_name)) {
      setKhatibSelectMode(f.khatib_name);
      setCustomKhatibName('');
    } else {
      setKhatibSelectMode('__custom__');
      setCustomKhatibName(f.khatib_name);
    }

    setFridayForm({
      friday_date: f.friday_date,
      bilal_name: f.bilal_name || '',
      khutbah_title: f.khutbah_title || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteFriday = async (id?: string) => {
    if (!id) return;
    if (!window.confirm('Adakah anda pasti mahu memadam rekod jadual Solat Jumaat ini?')) return;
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

  return (
    <div className="card-container" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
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
            Jadual Bertugas Imam Solat Jumaat & Laporan Tabung Jumaat
          </span>
        </div>

        <div style={{ display: 'flex', backgroundColor: '#f1f5f9', padding: '0.3rem', borderRadius: '10px', gap: '0.3rem', flexWrap: 'wrap' }}>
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
            <BookOpen size={15} /> Penugasan Imam Solat Jumaat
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

      {/* SUB-TAB 1: PENUGASAN IMAM SOLAT JUMAAT */}
      {subTab === 'friday' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {canEdit && (
            <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '14px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.08)', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0, marginBottom: '0.35rem', color: '#0f172a' }}>
                {editingFridayId ? 'Kemaskini Jadual Imam Solat Jumaat' : 'Tetapkan Jadual Imam Solat Jumaat'}
              </h3>
              <p style={{ marginTop: 0, marginBottom: '1.25rem', fontSize: '0.85rem', color: '#64748b' }}>
                Senarai pilihan hanya memaparkan pengguna berjawatan <strong>Imam</strong> sahaja. Pilih <em>"Imam dari Luar / Jemputan (Taip Nama)"</em> jika melibatkan imam jemputan luar.
              </p>

              <form onSubmit={handleSaveFridaySchedule} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
                {/* Tarikh Jumaat */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Tarikh Solat Jumaat</label>
                  <input
                    required
                    type="date"
                    value={fridayForm.friday_date}
                    onChange={(e) => setFridayForm({ ...fridayForm, friday_date: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontWeight: '500' }}
                  />
                </div>

                {/* Pilihan Imam Solat Jumaat */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Imam Bertugas (Solat Jumaat)</label>
                  <select
                    required
                    value={imamSelectMode}
                    onChange={(e) => setImamSelectMode(e.target.value)}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontWeight: '500' }}
                  >
                    <option value="">-- Pilih Imam --</option>
                    {imamUsers.map((im) => (
                      <option key={im.id} value={im.name}>
                        {im.name} ({formatRoleLabel(im.role)})
                      </option>
                    ))}
                    <option value="__custom__">+ Imam dari Luar / Jemputan (Taip Nama)</option>
                  </select>

                  {imamSelectMode === '__custom__' && (
                    <input
                      required
                      type="text"
                      placeholder="Taip nama penuh Imam jemputan luar..."
                      value={customImamName}
                      onChange={(e) => setCustomImamName(e.target.value)}
                      style={{ marginTop: '0.35rem', padding: '0.7rem', borderRadius: '8px', border: '2px solid #059669', backgroundColor: '#f0fdf4', fontWeight: '600' }}
                    />
                  )}
                </div>

                {/* Pilihan Khatib */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Khatib Khutbah</label>
                  <select
                    value={khatibSelectMode}
                    onChange={(e) => setKhatibSelectMode(e.target.value)}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', fontWeight: '500' }}
                  >
                    <option value="__same__">Sama seperti Imam Bertugas</option>
                    {imamUsers.map((im) => (
                      <option key={im.id} value={im.name}>
                        {im.name} ({formatRoleLabel(im.role)})
                      </option>
                    ))}
                    <option value="__custom__">+ Khatib dari Luar / Jemputan (Taip Nama)</option>
                  </select>

                  {khatibSelectMode === '__custom__' && (
                    <input
                      required
                      type="text"
                      placeholder="Taip nama Khatib jemputan luar..."
                      value={customKhatibName}
                      onChange={(e) => setCustomKhatibName(e.target.value)}
                      style={{ marginTop: '0.35rem', padding: '0.7rem', borderRadius: '8px', border: '2px solid #059669', backgroundColor: '#f0fdf4', fontWeight: '600' }}
                    />
                  )}
                </div>

                {/* Nama Bilal (Pilihan) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Nama Bilal (Pilihan)</label>
                  <input
                    type="text"
                    placeholder="Masukkan nama Bilal..."
                    value={fridayForm.bilal_name}
                    onChange={(e) => setFridayForm({ ...fridayForm, bilal_name: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc' }}
                  />
                </div>

                {/* Tajuk Khutbah / Catatan (Pilihan) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.88rem', fontWeight: '600', color: '#475569' }}>Tajuk Khutbah / Catatan (Pilihan)</label>
                  <input
                    type="text"
                    placeholder="Contoh: Memperkasa Ukhuwah Kariah..."
                    value={fridayForm.khutbah_title}
                    onChange={(e) => setFridayForm({ ...fridayForm, khutbah_title: e.target.value })}
                    style={{ padding: '0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc' }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                  {editingFridayId && (
                    <button
                      type="button"
                      onClick={resetFridayForm}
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
                    <span>{savingFriday ? 'Menyimpan...' : editingFridayId ? 'Kemaskini Jadual' : 'Simpan Jadual Solat Jumaat'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Friday Schedules Table */}
          <div style={{ backgroundColor: 'white', padding: '2rem', borderRadius: '14px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.08)', border: '1px solid #e2e8f0' }}>
            <h3 style={{ marginTop: 0, marginBottom: '1.25rem', color: '#0f172a' }}>
              Senarai Jadual Imam Solat Jumaat ({fridaySchedules.length})
            </h3>

            {fridaySchedules.length === 0 ? (
              <p style={{ color: '#64748b' }}>Tiada rekod jadual Solat Jumaat ditemui.</p>
            ) : (
              <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '640px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Tarikh Jumaat</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Imam Bertugas</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Khatib</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Bilal</th>
                      <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem' }}>Tajuk Khutbah</th>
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
                        <td style={{ padding: '0.85rem 1rem', color: '#059669', fontWeight: '700' }}>{f.imam_name || '-'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#1e293b', fontWeight: '600' }}>{f.khatib_name || '-'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#475569' }}>{f.bilal_name || '-'}</td>
                        <td style={{ padding: '0.85rem 1rem', color: '#64748b', fontSize: '0.88rem' }}>{f.khutbah_title || '-'}</td>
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

      {/* SUB-TAB 2: RINGKASAN KUTIPAN TABUNG JUMAAT MINGGUAN */}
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
