import React, { useState, useEffect } from 'react';
import { Wallet, Banknote, CreditCard, TrendingUp, Calendar } from 'lucide-react';

interface TabungWeek {
  friday_date: string;
  cash_amount: number;
  online_amount: number;
  total_amount: number;
  transaction_count: number;
}

const TabungJumaatWidget: React.FC = () => {
  const [weeks, setWeeks] = useState<TabungWeek[]>([]);
  const [overallTotal, setOverallTotal] = useState<number>(0);
  const [overallCash, setOverallCash] = useState<number>(0);
  const [overallOnline, setOverallOnline] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/v1/public/tabung-jumaat')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setWeeks(json.weeks || []);
          setOverallTotal(Number(json.overall_total || 0));
          setOverallCash(Number(json.overall_cash || 0));
          setOverallOnline(Number(json.overall_online || 0));
        }
      })
      .catch((err) => console.error('Failed to load tabung jumaat:', err))
      .finally(() => setLoading(false));
  }, []);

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

  const latestWeek = weeks[0] || null;

  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '1.75rem',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          borderBottom: '1px solid #f1f5f9',
          paddingBottom: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              backgroundColor: '#fef3c7',
              color: '#d97706',
              padding: '0.65rem',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Wallet size={24} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.35rem', color: '#0f172a', fontWeight: '700' }}>
              Kutipan Tabung Jumaat Mingguan
            </h2>
            <p style={{ margin: '0.15rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
              Laporan telus kutipan infaq & derma Tabung Jumaat Masjid Al-Hadhari setiap minggu
            </p>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            padding: '0.45rem 0.9rem',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <TrendingUp size={16} color="#059669" />
          <span style={{ fontSize: '0.82rem', color: '#065f46', fontWeight: '600' }}>
            Jumlah Terkumpul: <strong>RM {overallTotal.toFixed(2)}</strong>
          </span>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
          Memuatkan rekod kutipan Tabung Jumaat...
        </div>
      ) : weeks.length === 0 ? (
        <div style={{ padding: '2rem', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '12px', color: '#64748b' }}>
          Belum ada rekod kutipan Tabung Jumaat direkodkan.
        </div>
      ) : (
        <>
          {/* Highlight Latest Friday Collection */}
          {latestWeek && (
            <div
              style={{
                background: 'linear-gradient(135deg, #064e3b 0%, #047857 100%)',
                borderRadius: '14px',
                padding: '1.5rem',
                color: 'white',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.25rem',
                alignItems: 'center'
              }}
            >
              <div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'rgba(255,255,255,0.18)', padding: '0.25rem 0.7rem', borderRadius: '20px', fontSize: '0.78rem', fontWeight: '700', marginBottom: '0.5rem' }}>
                  <Calendar size={14} /> Kutipan Minggu Terkini
                </div>
                <div style={{ fontSize: '0.95rem', color: '#a7f3d0', fontWeight: '600' }}>
                  Jumaat, {formatDateDisplay(latestWeek.friday_date)}
                </div>
                <div style={{ fontSize: '2.25rem', fontWeight: '800', marginTop: '0.25rem', color: '#fde68a' }}>
                  RM {latestWeek.total_amount.toFixed(2)}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ backgroundColor: 'rgba(255,255,255,0.12)', padding: '0.9rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: '#a7f3d0', fontWeight: '600' }}>
                    <Banknote size={15} /> Tunai (Peti Tabung)
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: '700', marginTop: '0.3rem', color: 'white' }}>
                    RM {latestWeek.cash_amount.toFixed(2)}
                  </div>
                </div>

                <div style={{ backgroundColor: 'rgba(255,255,255,0.12)', padding: '0.9rem', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: '#a7f3d0', fontWeight: '600' }}>
                    <CreditCard size={15} /> Online / QR Bank
                  </div>
                  <div style={{ fontSize: '1.2rem', fontWeight: '700', marginTop: '0.3rem', color: 'white' }}>
                    RM {latestWeek.online_amount.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Weekly History Table */}
          <div style={{ overflowX: 'auto', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'left', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Minggu (Tarikh Jumaat)</th>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Tunai (RM)</th>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Online / QR (RM)</th>
                  <th style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#475569', fontSize: '0.85rem', fontWeight: '700' }}>Jumlah Mingguan (RM)</th>
                </tr>
              </thead>
              <tbody>
                {weeks.slice(0, 8).map((w, idx) => (
                  <tr
                    key={w.friday_date}
                    style={{
                      backgroundColor: idx === 0 ? '#f0fdf4' : idx % 2 === 0 ? 'white' : '#f8fafc',
                      borderBottom: '1px solid #e2e8f0'
                    }}
                  >
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0f172a', fontSize: '0.9rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span>Jumaat, {formatDateDisplay(w.friday_date)}</span>
                        {idx === 0 && (
                          <span style={{ backgroundColor: '#059669', color: 'white', fontSize: '0.68rem', padding: '0.1rem 0.45rem', borderRadius: '10px', fontWeight: '700' }}>
                            Terkini
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#334155', fontWeight: '600', fontSize: '0.9rem' }}>
                      {w.cash_amount.toFixed(2)}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#2563eb', fontWeight: '600', fontSize: '0.9rem' }}>
                      {w.online_amount.toFixed(2)}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#059669', fontWeight: '800', fontSize: '0.95rem' }}>
                      RM {w.total_amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: '#f8fafc', borderTop: '2px solid #cbd5e1', fontWeight: '700' }}>
                  <td style={{ padding: '0.85rem 1rem', color: '#0f172a', fontSize: '0.9rem' }}>Jumlah Keseluruhan</td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#334155', fontSize: '0.9rem' }}>{overallCash.toFixed(2)}</td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#2563eb', fontSize: '0.9rem' }}>{overallOnline.toFixed(2)}</td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right', color: '#059669', fontSize: '0.95rem', fontWeight: '800' }}>RM {overallTotal.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default TabungJumaatWidget;
