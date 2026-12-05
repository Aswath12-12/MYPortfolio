import { Request, Response, NextFunction } from 'express';

export interface SessionAdminUser {
  id: number;
  username: string;
  email: string;
  role: 'super_admin' | 'editor';
}

declare module 'express-session' {
  interface SessionData {
    adminUser?: SessionAdminUser;
  }
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!req.session || !req.session.adminUser) {
    res.status(401).json({
      error: 'Authentication required. Please log in as administrator.',
    });
    return;
  }
  next();
}

export function requireRole(allowedRoles: Array<'super_admin' | 'editor'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const adminUser = req.session?.adminUser;
    if (!adminUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!allowedRoles.includes(adminUser.role)) {
      res.status(403).json({
        error: 'Forbidden: insufficient permissions for this action.',
      });
      return;
    }
    next();
  };
}
