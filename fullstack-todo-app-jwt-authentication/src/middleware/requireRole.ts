import { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../config/prisma';

export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized.' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden.' });
    }

    return next();
  };
}

export function requireCurrentRole(...allowedRoles: Role[]) {
  const checkRole = requireRole(...allowedRoles);
  return async (req: Request, res: Response, next: NextFunction) => {
    res.set('Cache-Control', 'no-store');
    if (!req.user) return checkRole(req, res, next);
    try {
      const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { role: true } });
      if (!user) return res.status(401).json({ message: 'Unauthorized.' });
      req.user.role = user.role;
      return checkRole(req, res, next);
    } catch (error) {
      next(error);
    }
  };
}
