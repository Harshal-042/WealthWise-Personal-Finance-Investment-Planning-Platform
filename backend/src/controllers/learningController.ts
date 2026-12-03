import { Request, Response } from 'express';
import { Article, ARTICLE_CATEGORIES } from '../models/Article.ts';
import { ApiError, asyncHandler } from '../middleware/errorHandler.ts';

export const listArticles = asyncHandler(async (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const filter: Record<string, unknown> = { published: true };
  if (category && category !== 'All' && (ARTICLE_CATEGORIES as readonly string[]).includes(category)) {
    filter.category = category;
  }
  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { summary: { $regex: escaped, $options: 'i' } },
      { category: { $regex: escaped, $options: 'i' } },
    ];
  }

  const articles = await Article.find(filter)
    .select('title slug category summary readTimeMinutes authorName createdAt')
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    categories: ARTICLE_CATEGORIES,
    articles,
  });
});

export const getArticleBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = typeof req.params.slug === 'string' ? req.params.slug.trim().toLowerCase() : '';
  const article = await Article.findOne({ slug, published: true }).lean();
  if (!article) {
    throw new ApiError(404, 'Educational article not found');
  }
  res.json({ success: true, article });
});
