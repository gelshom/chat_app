import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { sendMessage, listMessages, editMessage } from '../controllers/message.controller.js';
import {
  deleteMessage, reactToMessage, markDelivered, markRead, typingStatus,
} from '../controllers/message.actions.controller.js';

const router = Router();
router.use(requireAuth);

router.post('/:chatId/messages', validate({ body: { text: { max: 5000 } } }), asyncHandler(sendMessage));
router.get('/:chatId/messages', asyncHandler(listMessages));
router.patch('/:chatId/messages/:messageId', validate({ body: { text: { required: true } } }), asyncHandler(editMessage));
router.delete('/:chatId/messages/:messageId', asyncHandler(deleteMessage));
router.post('/:chatId/messages/:messageId/react', validate({ body: { emoji: { required: true } } }), asyncHandler(reactToMessage));
router.post('/:chatId/delivered', asyncHandler(markDelivered));
router.post('/:chatId/read', asyncHandler(markRead));
router.post('/:chatId/typing', asyncHandler(typingStatus));

export default router;