import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  getProfile, searchUsers, updateProfile, getSettings, updateSettings, suggestFriends,
} from '../controllers/profile.controller.js';
import {
  blockUser, unblockUser, listBlocks, reportUser, getPresence, heartbeat,
} from '../controllers/social.controller.js';
import { getMe } from '../controllers/profile.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/me', asyncHandler(getMe));
router.get('/search', asyncHandler(searchUsers));
router.get('/suggestions', asyncHandler(suggestFriends));
router.get('/presence', asyncHandler(getPresence));
router.post('/heartbeat', asyncHandler(heartbeat));
router.get('/settings', asyncHandler(getSettings));
router.patch('/settings', validate({ body: { } }), asyncHandler(updateSettings));
router.patch('/profile', validate({ body: { displayName: { max: 50 }, username: { max: 30 }, bio: { max: 160 } } }), asyncHandler(updateProfile));
router.get('/u/:uid', asyncHandler(getProfile));

router.get('/blocks', asyncHandler(listBlocks));
router.post('/u/:uid/block', asyncHandler(blockUser));
router.delete('/u/:uid/block', asyncHandler(unblockUser));
router.post('/u/:uid/report', validate({ body: { reason: { required: true } } }), asyncHandler(reportUser));

export default router;