import app from './app';
import config from './config';
import { ensureUploadDir } from './utils/fileUtils';
import { logger } from './utils/logger';

ensureUploadDir();

const server = app.listen(config.port, () => {
  logger.info(`🚀 MedVault API server running on port ${config.port}`);
  logger.info(`📋 Environment: ${config.nodeEnv}`);
  logger.info(`🌐 Frontend URL: ${config.frontendUrl}`);
  logger.info(`📡 API URL: ${config.appUrl}/api/v1`);
});

process.on('unhandledRejection', (reason: Error) => {
  logger.error('Unhandled Rejection', { error: reason.message, stack: reason.stack });
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
  server.close(() => process.exit(1));
});

process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully');
  server.close(() => {
    logger.info('Process terminated');
    process.exit(0);
  });
});

export default server;
