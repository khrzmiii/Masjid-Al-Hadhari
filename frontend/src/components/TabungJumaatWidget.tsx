import React, { useState, useEffect } from 'react';
import { Wallet, Banknote, CreditCard, TrendingUp, Calendar, CheckCircle } from 'lucide-react';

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
        month: 'long',
        year: 'numeric'
      });
    } catch {
      return iso;
    }
  };

  const latestWeek = weeks[0] || null;
  const cashPct = latestWeek && latestWeek.total_amount > 0
    ? Math.round((latestWeek.cash_amount / latestWeek.total_amount) * 100)
    : 0;
  const onlinePct = latestWeek && latestWeek.total_amount > 0 ? 100 - cashPct : 0;

  return (
    <div
      className="card"
      style={{
        padding: '1.75rem',
        border: '1.5px solid rgba(10, 79, 50, 0.18)',
        borderTop: '4px solid var(--color-accent)',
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
            <Wallet size={24} color="var(--color-accent)" />
            <h2 style={{ margin: 0, fontSize: '1.35rem', color: 'var(--color-primary-dark)' }}>
              Kutipan Tabung Jumaat
            </h2>
          </div>
          {latestWeek && (
            <span
              style={{
                backgroundColor: 'rgba(212, 175, 55, 0.14)',
                color: '#8C6D1F',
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
              <Calendar size={12} /> {formatDateDisplay(latestWeek.friday_date)}
            </span>
          )}
        </div>

        {/* Featured Latest Friday Collection Box matching PrayerTimes emerald & gold theme */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', marginBottom: '0.8rem' }}>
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
              <Wallet size={22} color="var(--color-accent-light)" />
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
                Jumlah Kutipan Minggu Terkini
              </div>
              <div
                style={{
                  fontSize: '1.45rem',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  lineHeight: 1.2,
                  marginTop: '0.1rem'
                }}
              >
                <span style={{ fontSize: '0.95rem', color: 'var(--color-accent-light)', marginRight: '0.25rem' }}>RM</span>
                {loading ? '...' : latestWeek ? latestWeek.total_amount.toFixed(2) : '0.00'}
              </div>
            </div>
          </div>

          {/* Tunai vs Online Split Bar */}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.68rem', color: 'rgba(255,255,255,0.68)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <Banknote size={13} color="var(--color-accent-light)" /> Peti Tunai
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF', marginTop: '0.1rem' }}>
                RM {latestWeek ? latestWeek.cash_amount.toFixed(2) : '0.00'}
              </div>
            </div>
            <div style={{ borderLeft: '1px solid rgba(255,255,255,0.12)', paddingLeft: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.68rem', color: 'rgba(255,255,255,0.68)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                <CreditCard size={13} color="var(--color-accent-light)" /> Online / QR
              </div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF', marginTop: '0.1rem' }}>
                RM {latestWeek ? latestWeek.online_amount.toFixed(2) : '0.00'}
              </div>
            </div>
          </div>

          {/* Bottom Bar matching left card */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.5rem',
              fontSize: '0.8rem',
              color: 'rgba(255, 255, 255, 0.92)',
              backgroundColor: 'rgba(212, 175, 55, 0.14)',
              padding: '0.48rem 0.75rem',
              borderRadius: '8px',
              borderLeft: '3px solid var(--color-accent)'
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle size={14} color="var(--color-accent-light)" style={{ flexShrink: 0 }} />
              <span>
                <strong style={{ color: 'var(--color-accent-light)' }}>Pecahan:</strong> Tunai {cashPct}% • Online {onlinePct}%
              </span>
            </span>
          </div>
        </div>

        {/* Compact Weekly List */}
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
            Rekod Kutipan Mingguan
          </div>
          {weeks.length === 0 ? (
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
              Belum ada rekod kutipan Tabung Jumaat direkodkan.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {weeks.slice(0, 3).map((w, idx) => (
                <div
                  key={w.friday_date}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.6rem 0.85rem',
                    borderRadius: '10px',
                    backgroundColor: idx === 0 ? 'var(--color-bg-alt)' : '#F8FAF9',
                    border: idx === 0 ? '1px solid rgba(10, 79, 50, 0.2)' : '1px solid rgba(0, 0, 0, 0.05)',
                    fontSize: '0.86rem'
                  }}
                >
                  <div>
                    <span style={{ fontWeight: 600, color: 'var(--color-text-main)' }}>
                      {formatDateDisplay(w.friday_date)}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginLeft: '0.5rem' }}>
                      (Tunai RM {w.cash_amount.toFixed(0)} • QR RM {w.online_amount.toFixed(0)})
                    </span>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                    RM {w.total_amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer Cumulative Total */}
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
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <TrendingUp size={14} color="var(--color-primary)" /> Jumlah Terkumpul
        </span>
        <strong style={{ color: 'var(--color-primary-dark)', fontSize: '0.9rem' }}>
          RM {overallTotal.toFixed(2)}
        </strong>
      </div>
    </div>
  );
};

export default TabungJumaatWidget;
