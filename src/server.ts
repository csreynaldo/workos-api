import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { config } from './config';
import { logger } from './config/logger';
import { connectDB } from './prisma/client';
import { errorHandler, notFound } from './common/middleware/errorHandler';
import tenantRoutes from './modules/tenants/tenant.routes';

const app = express();
const httpServer = createServer(app);

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get('/health', (_req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/', (_req, res) => {
  res.json({ name: 'WorkOS API', version: '1.0.0', status: 'running' });
});

// Routes
app.use('/tenants', tenantRoutes);

app.use(notFound);
app.use(errorHandler);

const bootstrap = async (): Promise<void> => {
  try {
    await connectDB();
    httpServer.listen(config.app.port, () => {
      logger.info(`🚀 WorkOS API running on http://localhost:${config.app.port}`);
      logger.info(`📋 Health: http://localhost:${config.app.port}/health`);
      logger.info(`🏢 Register: POST http://localhost:${config.app.port}/tenants/register`);
    });
  } catch (err) {
    logger.error('❌ Failed to start:', { error: (err as Error).message });
    process.exit(1);
  }
};

process.on('SIGTERM', async () => {
  logger.info('Shutting down gracefully...');
  httpServer.close(() => process.exit(0));
});

bootstrap();

export { app, httpServer };
