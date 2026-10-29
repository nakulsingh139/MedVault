import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import corsOptions from './config/cors';
import { globalRateLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import routes from './routes';
import config from './config';

const app = express();

// Needed behind Render/Vercel/any proxy so req.ip and rate limiting see the real client IP
app.set('trust proxy', config.trustProxy);

// Security middleware
app.use(helmet());
app.use(cors(corsOptions));

// Rate limiting
app.use(globalRateLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parsing (manual since we want to keep deps minimal)
app.use((req, _res, next) => {
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const cookies: Record<string, string> = {};
    cookieHeader.split(';').forEach((cookie) => {
      const parts = cookie.split('=');
      const key = parts[0]?.trim();
      const value = parts.slice(1).join('=').trim();
      if (key) cookies[key] = decodeURIComponent(value);
    });
    (req as express.Request & { cookies: Record<string, string> }).cookies = cookies;
  } else {
    (req as express.Request & { cookies: Record<string, string> }).cookies = {};
  }
  next();
});

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/v1', routes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

// Global error handler
app.use(errorHandler);

export default app;
