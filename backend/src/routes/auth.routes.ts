import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  loginRateLimiter,
  registerRateLimiter,
  passwordResetRateLimiter,
} from '../middleware/rateLimiter';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../validators/auth.validator';

const router = Router();

router.post(
  '/register',
  registerRateLimiter,
  validate(registerSchema),
  (req, res, next) => authController.register(req, res, next)
);

router.post(
  '/login',
  loginRateLimiter,
  validate(loginSchema),
  (req, res, next) => authController.login(req, res, next)
);

router.post('/logout', (req, res, next) => authController.logout(req, res, next));

router.post('/refresh', (req, res, next) => authController.refreshToken(req, res, next));

router.get('/me', authenticate, (req, res, next) => authController.getMe(req, res, next));

router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  (req, res, next) => authController.changePassword(req, res, next)
);

router.post(
  '/forgot-password',
  passwordResetRateLimiter,
  validate(forgotPasswordSchema),
  (req, res, next) => authController.forgotPassword(req, res, next)
);

router.post(
  '/reset-password',
  passwordResetRateLimiter,
  validate(resetPasswordSchema),
  (req, res, next) => authController.resetPassword(req, res, next)
);

export default router;
