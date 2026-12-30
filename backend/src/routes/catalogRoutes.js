import { Router } from 'express';
import * as catalogController from '../controllers/catalogController.js';

const router = Router();

router.get('/settings/public', catalogController.getPublicSettings);
router.get('/categories', catalogController.getPublicCategories);
router.get('/categories/:slug', catalogController.getPublicCategoryBySlug);
router.get('/brands', catalogController.getPublicBrands);
router.get('/products', catalogController.getPublicProducts);
router.get('/products/autocomplete', catalogController.searchAutocomplete);
router.get('/products/:slug', catalogController.getProductBySlug);
router.get('/faqs', catalogController.getPublicFaqs);
router.post('/newsletter/subscribe', catalogController.subscribeNewsletter);

export default router;
