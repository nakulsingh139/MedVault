import { logger } from '../utils/logger';
import config from '../config';

export interface NotificationPayload {
  type: 'emergency_scan' | 'access_granted' | 'access_revoked' | 'password_reset';
  recipient: {
    name: string;
    phone?: string;
    email?: string;
  };
  data: Record<string, unknown>;
}

export class NotificationService {
  async sendNotification(payload: NotificationPayload): Promise<void> {
    // Check if real notification services are configured
    const hasEmail = config.smtp.host && config.smtp.user;
    const hasSMS = config.twilio.sid && config.twilio.authToken;

    if (hasEmail && payload.recipient.email) {
      await this.sendEmail(payload);
    }

    if (hasSMS && payload.recipient.phone) {
      await this.sendSMS(payload);
    }

    // Always log to console as fallback
    this.logToConsole(payload);
  }

  private async sendEmail(payload: NotificationPayload): Promise<void> {
    // Mock email implementation
    // To integrate real email, install nodemailer and configure SMTP
    // const nodemailer = require('nodemailer');
    // const transporter = nodemailer.createTransport({ ... });
    // await transporter.sendMail({ ... });

    logger.info('📧 Email notification (mock)', {
      to: payload.recipient.email,
      type: payload.type,
      subject: this.getSubject(payload.type),
    });
  }

  private async sendSMS(payload: NotificationPayload): Promise<void> {
    // Mock SMS implementation
    // To integrate real SMS, install twilio and configure
    // const twilio = require('twilio')(config.twilio.sid, config.twilio.authToken);
    // await twilio.messages.create({ ... });

    logger.info('📱 SMS notification (mock)', {
      to: payload.recipient.phone,
      type: payload.type,
    });
  }

  private logToConsole(payload: NotificationPayload): void {
    console.log('\n========================================');
    console.log(`🔔 NOTIFICATION: ${payload.type}`);
    console.log(`   To: ${payload.recipient.name}`);
    if (payload.recipient.phone) console.log(`   Phone: ${payload.recipient.phone}`);
    if (payload.recipient.email) console.log(`   Email: ${payload.recipient.email}`);
    console.log(`   Data:`, JSON.stringify(payload.data, null, 2));
    console.log('========================================\n');
  }

  private getSubject(type: NotificationPayload['type']): string {
    switch (type) {
      case 'emergency_scan':
        return '🚨 Your MedVault was accessed in an emergency';
      case 'access_granted':
        return 'MedVault: Doctor access granted';
      case 'access_revoked':
        return 'MedVault: Doctor access revoked';
      case 'password_reset':
        return 'MedVault: Password Reset Request';
      default:
        return 'MedVault Notification';
    }
  }

  async notifyEmergencyContacts(
    contacts: { name: string; phone: string }[],
    patientName: string
  ): Promise<void> {
    for (const contact of contacts) {
      await this.sendNotification({
        type: 'emergency_scan',
        recipient: {
          name: contact.name,
          phone: contact.phone,
        },
        data: {
          patient_name: patientName,
          message: `${patientName}'s medical records were accessed via emergency QR scan.`,
          timestamp: new Date().toISOString(),
        },
      });
    }
  }
}

export const notificationService = new NotificationService();
