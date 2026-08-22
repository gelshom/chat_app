import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  sendFriendRequest, listIncomingRequests, declineFriendRequest, removeFriend, listFriends, isFriends,
} from '../controllers/friend.controller.js';
import { acceptFriendRequest } from '../controllers/friend.accept.controller.js';
import {
  followUser, unfollowUser, listFollowers, listFollowing,
} from '../controllers/follow.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', asyncHandler(listFriends));
router.get('/requests', asyncHandler(listIncomingRequests));
router.post('/request/:uid', asyncHandler(sendFriendRequest));
router.post('/requests/:requestId/accept', asyncHandler(acceptFriendRequest));
router.delete('/requests/:requestId', asyncHandler(declineFriendRequest));
router.get('/status/:uid', asyncHandler(isFriends));
router.delete('/:uid', asyncHandler(removeFriend));

router.post('/:uid/follow', asyncHandler(followUser));
router.delete('/:uid/follow', asyncHandler(unfollowUser));
router.get('/followers', asyncHandler(listFollowers));
router.get('/following', asyncHandler(listFollowing));

export default router;