import { Router } from 'express';
import { getArticleBySlug, listArticles } from '../controllers/learningController.ts';

const router = Router();
router.get('/', listArticles);
router.get('/:slug', getArticleBySlug);

export default router;
