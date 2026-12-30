import { Router } from 'express';
import * as orderController from '../controllers/orderController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadReceiptImage } from '../middleware/upload.js';
import { createOrderSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);

router.post('/upload-receipt', uploadReceiptImage, orderController.uploadPaymentReceipt);
router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/my', orderController.getMyOrders);
router.get('/my/:id', orderController.getMyOrderById);

export default router;
