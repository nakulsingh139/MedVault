import QRCode from 'qrcode';
import config from '../config';

export async function generateQRDataURL(token: string): Promise<string> {
  const url = `${config.frontendUrl}/emergency/${token}`;
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: 'H',
    type: 'image/png',
    margin: 2,
    width: 400,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
  });
}

export async function generateQRBuffer(token: string): Promise<Buffer> {
  const url = `${config.frontendUrl}/emergency/${token}`;
  return QRCode.toBuffer(url, {
    errorCorrectionLevel: 'H',
    type: 'png',
    margin: 2,
    width: 600,
  });
}

export function getEmergencyUrl(token: string): string {
  return `${config.frontendUrl}/emergency/${token}`;
}
