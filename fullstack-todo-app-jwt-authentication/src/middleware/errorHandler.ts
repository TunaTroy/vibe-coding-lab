import { NextFunction, Request, Response } from 'express';

export function errorHandler(err: unknown, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof Error && 'type' in err && err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }

  return res.status(500).json({ message: 'Internal server error.' });
}
