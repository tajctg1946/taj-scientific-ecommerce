import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as catalogController from '../controllers/catalogController.js';
import { validate } from '../middleware/validate.js';
import { stockRequestSchema } from '../validators/schemas.js';

const router = Router();

const stockRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many restock requests. Please try again later.' },
});

router.get('/settings/public', catalogController.getPublicSettings);
router.get('/categories', catalogController.getPublicCategories);
router.get('/categories/:slug', catalogController.getPublicCategoryBySlug);
router.get('/brands', catalogController.getPublicBrands);
router.get('/products', catalogController.getPublicProducts);
router.get('/products/autocomplete', catalogController.searchAutocomplete);
router.post(
  '/products/:id/stock-request',
  stockRequestLimiter,
  validate(stockRequestSchema),
  catalogController.createStockRequest
);
router.get('/products/:slug', catalogController.getProductBySlug);
router.get('/faqs', catalogController.getPublicFaqs);
router.post('/newsletter/subscribe', catalogController.subscribeNewsletter);

export default router;
