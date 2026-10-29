import multer from 'multer';
import path from 'path';
import config from '../config';
import { validateMimeAndExtension } from '../utils/fileUtils';

const storage = multer.memoryStorage();

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void => {
  const validation = validateMimeAndExtension(file.mimetype, file.originalname);
  if (validation.valid) {
    cb(null, true);
  } else {
    cb(new Error(validation.error));
  }
};

export const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxFileSize,
    files: 1,
  },
  fileFilter,
});

export const uploadSingle = upload.single('file');
