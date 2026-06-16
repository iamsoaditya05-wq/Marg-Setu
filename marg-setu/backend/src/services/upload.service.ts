import { logger } from '../utils/logger';

// In development without Cloudinary configured, return placeholder URLs
const isDev = process.env.NODE_ENV !== 'production';
const cloudinaryConfigured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_CLOUD_NAME !== 'demo';

export const uploadToCloudinary = async (
  buffer: Buffer,
  folder: string,
  _fileName?: string
): Promise<string> => {
  if (!cloudinaryConfigured || isDev) {
    // Return a placeholder for dev/simulation
    return `https://placehold.co/600x400/1e293b/3b82f6?text=Marg+Setu`;
  }

  try {
    const { v2: cloudinary } = await import('cloudinary');
    return new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { folder: `margsetu/${folder}`, resource_type: 'image' },
        (error, result) => {
          if (error) { reject(new Error('Upload failed')); return; }
          resolve(result!.secure_url);
        }
      ).end(buffer);
    });
  } catch (error) {
    logger.error('Cloudinary upload error:', error);
    return `https://placehold.co/600x400/1e293b/3b82f6?text=Upload+Failed`;
  }
};

export const deleteFromCloudinary = async (_publicId: string): Promise<void> => {
  // no-op in dev
};

export const uploadMultipleImages = async (
  files: Express.Multer.File[],
  folder: string
): Promise<string[]> => {
  return Promise.all(files.map((f) => uploadToCloudinary(f.buffer, folder)));
};
