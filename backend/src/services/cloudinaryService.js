import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import { AppError } from '../utils/AppError.js';

const FOLDER_MAP = {
  products: 'taj-scientific/products',
  categories: 'taj-scientific/categories',
  brands: 'taj-scientific/brands',
  clients: 'taj-scientific/clients',
  receipts: 'taj-scientific/receipts',
  site: 'taj-scientific/site',
};

export async function uploadBufferToCloudinary(buffer, folderKey = 'products') {
  if (!isCloudinaryConfigured()) {
    throw new AppError(
      'Cloudinary is not configured on the server. Please configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.',
      503
    );
  }

  const folder = FOLDER_MAP[folderKey] || FOLDER_MAP.products;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [
          { width: 1600, height: 1600, crop: 'limit' },
          { quality: 'auto', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) {
          return reject(new AppError(`Image upload failed: ${error.message}`, 502));
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteFromCloudinary(publicId) {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  } catch (err) {
    console.warn(`[Cloudinary] Could not delete ${publicId}:`, err.message);
  }
}
