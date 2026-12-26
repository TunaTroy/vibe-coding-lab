import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import adminRoutes from './routes/adminRoutes';
import authRoutes from './routes/authRoutes';
import leaderboardRoutes from './routes/leaderboardRoutes';
import levelRoutes from './routes/levelRoutes';
import todoRoutes from './routes/todoRoutes';
import tenseRoutes from './routes/tenseRoutes'; 
import { bossRoutes } from './routes/bossRoutes';
import { dashboardRoutes } from './routes/dashboardRoutes';
import { teacherQuestionRoutes } from './routes/teacherQuestionRoutes';
import { shopRoutes } from './routes/shopRoutes';
import { adminShopRoutes } from './routes/adminShopRoutes';

export const app = express();
// Vercel terminates HTTPS in front of the Node function.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

// Configure helmet with COOP allowing popups for Google Sign-In
app.use(
  helmet({
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
  })
);
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production') {
    const origin = req.get('origin');
    const sameOrigin = `https://${req.get('host')}`;
    if ((origin && origin !== sameOrigin) ||
      (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('sec-fetch-site') === 'cross-site')) {
      return res.status(403).json({ message: 'Cross-origin request denied.' });
    }
  }
  next();
});
app.use(cors({ origin: process.env.NODE_ENV === 'production' ? false : true, credentials: true }));
app.use(cookieParser());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/auth', authRoutes);
app.use('/todos', todoRoutes);
app.use('/api/admin/shop', adminShopRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/teacher', teacherQuestionRoutes);
app.use('/api/levels', levelRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/tenses', tenseRoutes);
app.use('/api', dashboardRoutes);
app.use('/api', bossRoutes);

app.use(errorHandler);
