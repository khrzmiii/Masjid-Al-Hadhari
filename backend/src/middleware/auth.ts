import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getDb } from '../db';

const JWT_SECRET = process.env.JWT_SECRET || 'rahsia_masjid_123';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
    name: string;
    phone_number?: string;
    avatar_url?: string;
    auth_provider?: string;
  };
}

export const verifyToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Akses ditolak. Token tidak ditemui.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    // Fetch fresh user data from DB to prevent stale token roles
    getDb().then(db => {
      db.get('SELECT role, name, phone_number, avatar_url, auth_provider FROM users WHERE id = ?', [decoded.id]).then(dbUser => {
        if (!dbUser) {
          return res.status(401).json({ error: 'Pengguna tidak dijumpai.' });
        }
        
        req.user = {
          id: decoded.id,
          email: decoded.email,
          role: dbUser.role,
          name: dbUser.name,
          phone_number: dbUser.phone_number || '',
          avatar_url: dbUser.avatar_url || '',
          auth_provider: dbUser.auth_provider || 'local'
        };
        
        // Check if user is pending
        if (req.user.role === 'pending') {
          return res.status(403).json({ error: 'Akaun anda sedang diproses. Sila tunggu kelulusan Super Admin.' });
        }

        // Issue a sliding 1-hour token so active users stay authenticated for 1 hour from their latest activity
        const refreshedToken = jwt.sign(
          { id: req.user.id, email: req.user.email, role: req.user.role },
          JWT_SECRET,
          { expiresIn: '1h' }
        );
        res.setHeader('X-Refreshed-Token', refreshedToken);
        
        next();
      }).catch(err => {
        return res.status(500).json({ error: 'Ralat pelayan.' });
      });
    }).catch(err => {
      return res.status(500).json({ error: 'Ralat pelayan.' });
    });
  } catch (err) {
    return res.status(403).json({ error: 'Token tidak sah atau telah tamat tempoh.' });
  }
};

export const verifySuperAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'super_admin') {
    return res.status(403).json({ error: 'Akses ditolak. Peranan Super Admin diperlukan.' });
  }
  next();
};

export const verifyRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    // Super admin can access anything
    if (req.user?.role === 'super_admin') {
      return next();
    }
    
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Akses ditolak. Anda tiada kebenaran untuk tindakan ini.' });
    }
    
    next();
  };
};
