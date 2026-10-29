import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg',
];

const ALLOWED_EXTENSIONS = ['.pdf', '.jpg', '.jpeg', '.png'];

// Magic number signatures
const MAGIC_NUMBERS: Record<string, Buffer> = {
  'application/pdf': Buffer.from([0x25, 0x50, 0x44, 0x46]),
  'image/png': Buffer.from([0x89, 0x50, 0x4e, 0x47]),
  'image/jpeg': Buffer.from([0xff, 0xd8, 0xff]),
};

// Used by multer's fileFilter (file content is not available there yet)
export function validateMimeAndExtension(
  mimetype: string,
  originalname: string
): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(mimetype)) {
    return { valid: false, error: `File type ${mimetype} is not allowed. Allowed: PDF, JPG, PNG` };
  }

  const ext = path.extname(originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: `File extension ${ext} is not allowed` };
  }

  return { valid: true };
}

export function validateFileType(
  mimetype: string,
  originalname: string,
  buffer: Buffer
): { valid: boolean; error?: string } {
  const basic = validateMimeAndExtension(mimetype, originalname);
  if (!basic.valid) return basic;

  // Check magic numbers
  let magicValid = false;
  for (const [type, magic] of Object.entries(MAGIC_NUMBERS)) {
    if (mimetype === type || (mimetype === 'image/jpg' && type === 'image/jpeg')) {
      const fileHeader = buffer.subarray(0, magic.length);
      if (fileHeader.equals(magic)) {
        magicValid = true;
        break;
      }
    }
  }

  // For JPEG, also check for JFIF/EXIF markers
  if (!magicValid && (mimetype === 'image/jpeg' || mimetype === 'image/jpg')) {
    if (buffer[0] === 0xff && buffer[1] === 0xd8) {
      magicValid = true;
    }
  }

  if (!magicValid) {
    return { valid: false, error: 'File content does not match its declared type' };
  }

  return { valid: true };
}

export function generateUniqueFilename(originalname: string): string {
  const ext = path.extname(originalname).toLowerCase();
  return `${uuidv4()}${ext}`;
}

export function getUploadPath(filename: string): string {
  return path.join(config.upload.dir, filename);
}

export function deleteFile(filePath: string): void {
  const fullPath = path.resolve(filePath);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

export function ensureUploadDir(): void {
  const dir = path.resolve(config.upload.dir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}
