import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as chatController from '../controllers/chatController.js';
import { validate } from '../middleware/validate.js';
import { createChatSessionSchema, chatMessageSchema } from '../validators/schemas.js';

const router = Router();

const sessionStartLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many chat sessions started. Please try again shortly.' },
});

router.post('/sessions', sessionStartLimiter, validate(createChatSessionSchema), chatController.createChatSession);
router.get('/sessions/:id', chatController.getChatSession);
router.post('/sessions/:id/messages', validate(chatMessageSchema), chatController.postCustomerChatMessage);
router.post('/sessions/:id/close', chatController.closeCustomerChatSession);

export default router;
