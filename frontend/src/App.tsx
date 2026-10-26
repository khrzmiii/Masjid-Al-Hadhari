import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PublicPortal from './pages/PublicPortal';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import HistoryPage from './pages/HistoryPage';
import CommitteePage from './pages/CommitteePage';
import ActivitiesPage from './pages/ActivitiesPage';
import VerifyEmail from './pages/VerifyEmail';
import ProfilePage from './pages/ProfilePage';
import { GoogleOAuthProvider } from '@react-oauth/google';

const GOOGLE_CLIENT_ID = '783033815393-v7ov3t2urut7aa30o7b37cuaaberd8pg.apps.googleusercontent.com';

// 1 Hour Inactivity Timeout (in milliseconds)
const INACTIVITY_TIMEOUT_MS = 60 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 5 * 1000;
const TOKEN_REFRESH_PING_MS = 10 * 60 * 1000;

const isJwtExpired = (token: string): boolean => {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    if (payload.exp && payload.exp * 1000 < Date.now()) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
};

let isTerminatingSession = false;

const terminateSession = (reasonMessage?: string) => {
  if (isTerminatingSession) return;
  const hadSession = !!(localStorage.getItem('adminToken') || localStorage.getItem('adminUser'));
  localStorage.removeItem('adminToken');
  localStorage.removeItem('token');
  localStorage.removeItem('adminUser');
  localStorage.removeItem('lastActiveAt');

  if (hadSession) {
    isTerminatingSession = true;
    if (reasonMessage) {
      alert(reasonMessage);
    }
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    } else {
      window.location.reload();
    }
    setTimeout(() => {
      isTerminatingSession = false;
    }, 2000);
  }
};

const checkSessionValidity = (): boolean => {
  const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
  const userStr = localStorage.getItem('adminUser');

  if (!token && !userStr) {
    return false;
  }

  if (!token || !userStr) {
    terminateSession();
    return false;
  }

  const now = Date.now();
  const lastActiveStr = localStorage.getItem('lastActiveAt');

  if (lastActiveStr) {
    const lastActive = Number(lastActiveStr);
    if (isNaN(lastActive) || now - lastActive >= INACTIVITY_TIMEOUT_MS) {
      terminateSession('Sesi anda telah tamat kerana tidak aktif selama 1 jam. Sila log masuk semula.');
      return false;
    }
  } else {
    // Initialize lastActiveAt if not present yet, provided token is still valid
    if (isJwtExpired(token)) {
      terminateSession('Sesi log masuk anda telah tamat tempoh. Sila log masuk semula.');
      return false;
    }
    localStorage.setItem('lastActiveAt', String(now));
  }

  if (isJwtExpired(token)) {
    terminateSession('Sesi log masuk anda telah tamat tempoh. Sila log masuk semula.');
    return false;
  }

  return true;
};

// Install global fetch interceptor once to keep sliding token updated and catch expired tokens
let fetchInterceptorInstalled = false;
const installFetchInterceptor = () => {
  if (fetchInterceptorInstalled || typeof window === 'undefined') return;
  fetchInterceptorInstalled = true;

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const response = await originalFetch(input, init);

    try {
      const urlStr = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

      // Update sliding 1-hour JWT token if backend sent a refreshed token
      const refreshedToken = response.headers.get('X-Refreshed-Token');
      if (refreshedToken && localStorage.getItem('adminToken')) {
        localStorage.setItem('adminToken', refreshedToken);
      }

      // Auto-terminate session if an API request fails due to invalid/expired token
      const isPublicAuthRoute =
        urlStr.includes('/api/v1/auth/login') ||
        urlStr.includes('/api/v1/auth/register') ||
        urlStr.includes('/api/v1/auth/google') ||
        urlStr.includes('/api/v1/auth/verify') ||
        urlStr.includes('/api/v1/auth/forgot-password') ||
        urlStr.includes('/api/v1/auth/reset-password') ||
        urlStr.includes('/api/v1/auth/resend-verification');

      if (!isPublicAuthRoute && urlStr.includes('/api/v1/') && (response.status === 401 || response.status === 403)) {
        const cloned = response.clone();
        cloned.json().then((data) => {
          const errText = data?.error || '';
          if (
            response.status === 401 ||
            errText.includes('Token') ||
            errText.includes('Pengguna tidak dijumpai') ||
            errText.includes('tidak disahkan')
          ) {
            terminateSession('Sesi log masuk anda telah tamat tempoh. Sila log masuk semula.');
          }
        }).catch(() => {});
      }
    } catch {
      // Ignore interceptor inspection errors
    }

    return response;
  };
};

installFetchInterceptor();

const SessionManager: React.FC = () => {
  useEffect(() => {
    // 1. Validate session immediately when app opens
    checkSessionValidity();

    let lastRecordedActivity = Date.now();
    let lastTokenPing = Date.now();

    // 2. Record user activity (click, scroll, touch, keydown, mousemove)
    const handleUserActivity = () => {
      const token = localStorage.getItem('adminToken') || localStorage.getItem('token');
      if (!token) return;

      // First check if 1 hour of inactivity already passed before this interaction
      if (!checkSessionValidity()) {
        return;
      }

      const now = Date.now();
      if (now - lastRecordedActivity >= ACTIVITY_THROTTLE_MS) {
        lastRecordedActivity = now;
        localStorage.setItem('lastActiveAt', String(now));
      }

      // Periodically refresh backend token while user is actively scrolling/clicking
      if (now - lastTokenPing >= TOKEN_REFRESH_PING_MS) {
        lastTokenPing = now;
        fetch('/api/v1/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        checkSessionValidity();
      }
    };

    const activityEvents: (keyof WindowEventMap)[] = [
      'click',
      'scroll',
      'keydown',
      'touchstart',
      'touchmove',
      'mousemove'
    ];

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, handleUserActivity, { passive: true, capture: true });
    });

    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('pageshow', handleVisibilityOrFocus);

    // 3. Periodic check every 10 seconds when tab is left open idle
    const intervalId = window.setInterval(() => {
      checkSessionValidity();
    }, 10000);

    return () => {
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, handleUserActivity, { capture: true });
      });
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('pageshow', handleVisibilityOrFocus);
      window.clearInterval(intervalId);
    };
  }, []);

  return null;
};

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <SessionManager />
        <Routes>
          <Route path="/" element={<PublicPortal />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/sejarah" element={<HistoryPage />} />
          <Route path="/jawatankuasa" element={<CommitteePage />} />
          <Route path="/aktiviti" element={<ActivitiesPage />} />
          <Route path="/profil" element={<ProfilePage />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
        </Routes>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

export default App;
