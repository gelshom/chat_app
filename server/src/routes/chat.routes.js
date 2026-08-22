import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  createDirectChatHandler, createGroup, getChat, listChats, listArchived, renameGroup, updateGroupAvatar,
} from '../controllers/chat.controller.js';
import {
  addMembers, removeMember, setMemberRole, leaveGroup,
} from '../controllers/group.controller.js';
import {
  togglePin, toggleMute, toggleArchive,
} from '../controllers/group.actions.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', asyncHandler(listChats));
router.get('/archived', asyncHandler(listArchived));
router.get('/:chatId', asyncHandler(getChat));

router.post('/direct/:uid', asyncHandler(createDirectChatHandler));
router.post('/groups', validate({ body: { name: { required: true }, memberIds: { type: 'array' } } }), asyncHandler(createGroup));
router.patch('/groups/:chatId', validate({ body: { name: { required: true } } }), asyncHandler(renameGroup));
router.patch('/groups/:chatId/avatar', validate({ body: { avatar: { required: true } } }), asyncHandler(updateGroupAvatar));
router.post('/groups/:chatId/members', validate({ body: { memberIds: { required: true } } }), asyncHandler(addMembers));
router.delete('/groups/:chatId/members/:uid', asyncHandler(removeMember));
router.patch('/groups/:chatId/members/:uid/role', validate({ body: { role: { required: true } } }), asyncHandler(setMemberRole));
router.post('/groups/:chatId/leave', asyncHandler(leaveGroup));

router.post('/:chatId/pin', asyncHandler(togglePin));
router.post('/:chatId/mute', asyncHandler(toggleMute));
router.post('/:chatId/archive', asyncHandler(toggleArchive));

export default router;