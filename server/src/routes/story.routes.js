import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import {
  createStory, listStories, viewStory, reactToStory, deleteStory, myStories, createHighlight, listHighlights,
} from '../controllers/story.controller.js';

const router = Router();
router.use(requireAuth);

router.get('/', asyncHandler(listStories));
router.get('/mine', asyncHandler(myStories));
router.post('/', validate({ body: { media: { required: true }, type: { max: 20 } } }), asyncHandler(createStory));
router.get('/highlights/:uid', asyncHandler(listHighlights));
router.post('/highlights', validate({ body: { title: { required: true }, storyIds: { required: true } } }), asyncHandler(createHighlight));
router.post('/:storyId/view', asyncHandler(viewStory));
router.post('/:storyId/react', validate({ body: { emoji: { required: true } } }), asyncHandler(reactToStory));
router.delete('/:storyId', asyncHandler(deleteStory));

export default router;