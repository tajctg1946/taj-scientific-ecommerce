import { Router } from 'express';
import * as accountController from '../controllers/accountController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileSchema, changePasswordSchema, addressSchema } from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);

router.get('/profile', accountController.getProfile);
router.patch('/profile', validate(updateProfileSchema), accountController.updateProfile);
router.patch('/change-password', validate(changePasswordSchema), accountController.changePassword);

router.get('/addresses', accountController.listAddresses);
router.post('/addresses', validate(addressSchema), accountController.createAddress);
router.patch('/addresses/:id', validate(addressSchema), accountController.updateAddress);
router.delete('/addresses/:id', accountController.deleteAddress);
router.patch('/addresses/:id/default', accountController.setDefaultAddress);

export default router;
