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
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch('/api/v1/public/tabung-jumaat')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setWeeks(json.weeks || []);
          setOverallTotal(Number(json.overall_total || 0));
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
        month: 'short',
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
        borderRadius: '18px',
        padding: '1.5rem',
        boxShadow: '0 8px 20px -4px rgba(217, 119, 6, 0.12)',
        border: '2px solid #d97706',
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
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '1.15rem',
            paddingBottom: '0.85rem',
            borderBottom: '1px solid #e2e8f0'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                backgroundColor: '#fef3c7',
                color: '#d97706',
                padding: '0.6rem',
                borderRadius: '12px',
                border: '1px solid #fde68a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Wallet size={22} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a', fontWeight: '800' }}>
                Kutipan Tabung Jumaat
              </h2>
              <p style={{ margin: '0.1rem 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                Rekod infaq mingguan Masjid Al-Hadhari
              </p>
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748b', fontSize: '0.9rem' }}>
            Memuatkan rekod kutipan...
          </div>
        ) : weeks.length === 0 ? (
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
            Belum ada rekod kutipan Tabung Jumaat direkodkan.
          </div>
        ) : (
          <>
            {/* Featured Latest Friday Collection Card */}
            {latestWeek && (
              <div
                style={{
                  background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                  borderRadius: '14px',
                  padding: '1.15rem',
                  color: 'white',
                  marginBottom: '1rem',
                  boxShadow: '0 4px 12px rgba(15, 23, 42, 0.2)'
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.4rem',
                    marginBottom: '0.5rem'
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      backgroundColor: 'rgba(251, 191, 36, 0.2)',
                      color: '#fde68a',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '20px',
                      fontSize: '0.73rem',
                      fontWeight: '700'
                    }}
                  >
                    <Calendar size={13} /> Kutipan Terkini
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#cbd5e1', fontWeight: '600' }}>
                    Jumaat, {formatDateDisplay(latestWeek.friday_date)}
                  </span>
                </div>

                <div style={{ fontSize: '1.9rem', fontWeight: '800', color: '#fbbf24', marginBottom: '0.75rem' }}>
                  RM {latestWeek.total_amount.toFixed(2)}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '9px',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: '#94a3b8', fontWeight: '600' }}>
                      <Banknote size={13} color="#34d399" /> Tunai
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.15rem', color: 'white' }}>
                      RM {latestWeek.cash_amount.toFixed(2)}
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '9px',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.72rem', color: '#94a3b8', fontWeight: '600' }}>
                      <CreditCard size={13} color="#60a5fa" /> Online / QR
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: '700', marginTop: '0.15rem', color: 'white' }}>
                      RM {latestWeek.online_amount.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Compact Weekly List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: '700', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '0.15rem' }}>
                Sejarah Kutipan Mingguan
              </div>
              {weeks.slice(0, 4).map((w, idx) => (
                <div
                  key={w.friday_date}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.6rem 0.8rem',
                    borderRadius: '10px',
                    backgroundColor: idx === 0 ? '#fffbeb' : '#f8fafc',
                    border: idx === 0 ? '1px solid #fde68a' : '1px solid #e2e8f0',
                    fontSize: '0.84rem'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '700', color: '#0f172a' }}>
                      Jumaat, {formatDateDisplay(w.friday_date)}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: '#64748b' }}>
                      Tunai: RM {w.cash_amount.toFixed(2)} • Online: RM {w.online_amount.toFixed(2)}
                    </div>
                  </div>
                  <div style={{ fontWeight: '800', color: '#059669', fontSize: '0.92rem' }}>
                    RM {w.total_amount.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer Total Badge */}
      <div
        style={{
          marginTop: '1rem',
          paddingTop: '0.75rem',
          borderTop: '1px solid #f1f5f9',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.84rem'
        }}
      >
        <span style={{ color: '#64748b', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <TrendingUp size={15} color="#d97706" /> Jumlah Terkumpul
        </span>
        <span style={{ fontWeight: '800', color: '#b45309', fontSize: '0.95rem' }}>
          RM {overallTotal.toFixed(2)}
        </span>
      </div>
    </div>
  );
};

export default TabungJumaatWidget;
