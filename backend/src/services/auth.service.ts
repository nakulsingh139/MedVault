import crypto from 'crypto';
import { query } from '../config/database';
import { hashPassword, comparePassword } from '../utils/hash';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { encrypt } from '../utils/encryption';
import { AppError } from '../middleware/errorHandler';
import { RegisterInput, LoginInput, ChangePasswordInput } from '../validators/auth.validator';
import { TokenPayload } from '../types';
import config from '../config';

export class AuthService {
  async register(input: RegisterInput) {
    // Check if email already exists
    const existing = await query('SELECT id FROM users WHERE email = $1', [input.email]);
    if (existing.rows.length > 0) {
      throw new AppError('Email already registered', 409);
    }

    const passwordHash = await hashPassword(input.password);

    const userResult = await query(
      `INSERT INTO users (full_name, email, password_hash, phone, date_of_birth, role)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name, email, phone, date_of_birth, role, ai_consent, created_at`,
      [
        input.full_name,
        input.email,
        passwordHash,
        input.phone || null,
        input.date_of_birth || null,
        input.role || 'patient',
      ]
    );

    const user = userResult.rows[0];

    // Auto-create medical profile
    const emptyArray = encrypt(JSON.stringify([]));
    const emptyString = encrypt('');
    const profileResult = await query(
      `INSERT INTO medical_profiles (user_id, allergies_encrypted, medical_conditions_encrypted, current_medications_encrypted, notes_encrypted)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [user.id, emptyArray, emptyArray, emptyArray, emptyString]
    );

    // Auto-generate QR code
    const qrToken = crypto.randomBytes(32).toString('hex');
    await query(
      `INSERT INTO qr_codes (profile_id, qr_token, is_active)
       VALUES ($1, $2, true)`,
      [profileResult.rows[0].id, qrToken]
    );

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        date_of_birth: user.date_of_birth,
        role: user.role,
        ai_consent: user.ai_consent,
      },
      accessToken,
      refreshToken,
    };
  }

  async login(input: LoginInput) {
    const userResult = await query(
      'SELECT id, full_name, email, password_hash, phone, date_of_birth, role, is_active, ai_consent FROM users WHERE email = $1',
      [input.email]
    );

    if (userResult.rows.length === 0) {
      throw new AppError('Invalid email or password', 401);
    }

    const user = userResult.rows[0];

    if (!user.is_active) {
      throw new AppError('Account has been deactivated. Contact support.', 403);
    }

    const isValidPassword = await comparePassword(input.password, user.password_hash);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return {
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        date_of_birth: user.date_of_birth,
        role: user.role,
        ai_consent: user.ai_consent,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(refreshTokenStr: string) {
    if (!refreshTokenStr) {
      throw new AppError('Refresh token required', 401);
    }

    try {
      const payload = verifyRefreshToken(refreshTokenStr);
      const userResult = await query(
        'SELECT id, email, role, is_active FROM users WHERE id = $1',
        [payload.userId]
      );

      if (userResult.rows.length === 0) {
        throw new AppError('User not found', 401);
      }

      if (!userResult.rows[0].is_active) {
        throw new AppError('Account deactivated', 403);
      }

      const tokenPayload: TokenPayload = {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
      };

      const newAccessToken = generateAccessToken(tokenPayload);
      const newRefreshToken = generateRefreshToken(tokenPayload);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError('Invalid refresh token', 401);
    }
  }

  async changePassword(userId: number, input: ChangePasswordInput) {
    const userResult = await query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    const isValid = await comparePassword(input.current_password, userResult.rows[0].password_hash);
    if (!isValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    const newHash = await hashPassword(input.new_password);
    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [newHash, userId]
    );

    return { message: 'Password changed successfully' };
  }

  async forgotPassword(email: string) {
    const userResult = await query('SELECT id FROM users WHERE email = $1', [email]);

    // Always return success to prevent email enumeration
    if (userResult.rows.length === 0) {
      return { message: 'If the email exists, a reset link has been sent.' };
    }

    const userId = userResult.rows[0].id;
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await query(
      `INSERT INTO password_reset_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, token, expiresAt]
    );

    const resetUrl = `${config.frontendUrl}/reset-password?token=${token}`;
    console.log('\n========================================');
    console.log('🔑 PASSWORD RESET LINK (no email service configured):');
    console.log(resetUrl);
    console.log('========================================\n');

    return { message: 'If the email exists, a reset link has been sent.' };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenResult = await query(
      `SELECT id, user_id, expires_at, used
       FROM password_reset_tokens
       WHERE token = $1`,
      [token]
    );

    if (tokenResult.rows.length === 0) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    const resetToken = tokenResult.rows[0];

    if (resetToken.used) {
      throw new AppError('This reset link has already been used', 400);
    }

    if (new Date(resetToken.expires_at) < new Date()) {
      throw new AppError('Reset token has expired', 400);
    }

    const newHash = await hashPassword(newPassword);
    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [newHash, resetToken.user_id]
    );

    await query(
      'UPDATE password_reset_tokens SET used = true WHERE id = $1',
      [resetToken.id]
    );

    return { message: 'Password reset successfully' };
  }

  async getMe(userId: number) {
    const userResult = await query(
      `SELECT id, full_name, email, phone, date_of_birth, role, is_active, ai_consent, created_at
       FROM users WHERE id = $1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new AppError('User not found', 404);
    }

    return userResult.rows[0];
  }
}

export const authService = new AuthService();
