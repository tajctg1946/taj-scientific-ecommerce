import { Router } from 'express';
import * as cartController from '../controllers/cartController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { cartItemSchema, cartSyncSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);

router.get('/', cartController.getCart);
router.post('/items', validate(cartItemSchema), cartController.addCartItem);
router.patch('/items/:productId', cartController.updateCartItem);
router.delete('/items/:productId', cartController.removeCartItem);
router.delete('/', cartController.clearCart);
router.post('/sync', validate(cartSyncSchema), cartController.syncCart);

export default router;
