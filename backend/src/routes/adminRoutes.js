import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import * as chatController from '../controllers/chatController.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadMultipleImages, uploadSingleImage } from '../middleware/upload.js';
import {
  categorySchema,
  brandSchema,
  productSchema,
  faqSchema,
  updateOrderStatusSchema,
  verifyPaymentSchema,
  updateDeliveryInfoSchema,
  chatMessageSchema,
  updateStockRequestSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', adminController.getDashboardOverview);

// Media uploads
router.post('/upload/single', uploadSingleImage, adminController.uploadAdminImages);
router.post('/upload/multiple', uploadMultipleImages, adminController.uploadAdminImages);
router.delete('/upload/:publicId(*)', adminController.deleteAdminImage);

// Products
router.get('/products', adminController.adminListProducts);
router.get('/products/:id', adminController.adminGetProduct);
router.post('/products', validate(productSchema), adminController.adminCreateProduct);
router.patch('/products/:id', validate(productSchema), adminController.adminUpdateProduct);
router.delete('/products/:id', adminController.adminDeleteProduct);

// Categories
router.get('/categories', adminController.adminListCategories);
router.post('/categories', validate(categorySchema), adminController.adminCreateCategory);
router.patch('/categories/reorder', adminController.adminReorderCategories);
router.patch('/categories/:id', validate(categorySchema), adminController.adminUpdateCategory);
router.delete('/categories/:id', adminController.adminDeleteCategory);

// Brands
router.get('/brands', adminController.adminListBrands);
router.post('/brands', validate(brandSchema), adminController.adminCreateBrand);
router.patch('/brands/:id', validate(brandSchema), adminController.adminUpdateBrand);
router.delete('/brands/:id', adminController.adminDeleteBrand);

// Orders
router.get('/orders', adminController.adminListOrders);
router.get('/orders/:id', adminController.adminGetOrder);
router.patch('/orders/:id/status', validate(updateOrderStatusSchema), adminController.adminUpdateOrderStatus);
router.patch('/orders/:id/payment', validate(verifyPaymentSchema), adminController.adminVerifyOrderPayment);
router.patch('/orders/:id/delivery', validate(updateDeliveryInfoSchema), adminController.adminUpdateOrderDelivery);
router.post('/orders/:id/cancel', adminController.adminCancelOrder);

// Customers
router.get('/customers', adminController.adminListCustomers);
router.get('/customers/:id', adminController.adminGetCustomer);
router.patch('/customers/:id/status', adminController.adminToggleCustomerStatus);
router.delete('/customers/:id', adminController.adminDeleteCustomer);

// Settings (CMS, Payments, Delivery)
router.get('/settings', adminController.adminGetSettings);
router.patch('/settings', adminController.adminUpdateSettings);

// FAQs
router.get('/faqs', adminController.adminListFaqs);
router.post('/faqs', validate(faqSchema), adminController.adminCreateFaq);
router.patch('/faqs/reorder', adminController.adminReorderFaqs);
router.patch('/faqs/:id', validate(faqSchema), adminController.adminUpdateFaq);
router.delete('/faqs/:id', adminController.adminDeleteFaq);

// Activity logs
router.get('/activity-logs', adminController.adminListActivityLogs);

// Newsletter subscribers
router.get('/newsletter', adminController.adminListNewsletterSubscribers);
router.delete('/newsletter/:id', adminController.adminDeleteNewsletterSubscriber);

// Live temporary chat sessions (10-minute sessions)
router.get('/chats', chatController.adminListChatSessions);
router.get('/chats/:id', chatController.adminGetChatSession);
router.post('/chats/:id/reply', validate(chatMessageSchema), chatController.adminReplyChatSession);
router.patch('/chats/:id/close', chatController.adminCloseChatSession);
router.delete('/chats/:id', chatController.adminDeleteChatSession);

// Out-of-stock customer product requests
router.get('/stock-requests', adminController.adminListStockRequests);
router.patch('/stock-requests/:id', validate(updateStockRequestSchema), adminController.adminUpdateStockRequest);
router.delete('/stock-requests/:id', adminController.adminDeleteStockRequest);

export default router;
