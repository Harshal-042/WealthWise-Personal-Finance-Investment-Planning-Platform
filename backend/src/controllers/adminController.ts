import { Request, Response } from 'express';
import { User } from '../models/User.ts';
import { FinancialProfile } from '../models/FinancialProfile.ts';
import { Recommendation } from '../models/Recommendation.ts';
import { Goal } from '../models/Goal.ts';
import { Booking } from '../models/Booking.ts';
import { Article } from '../models/Article.ts';
import { Advisor } from '../models/Advisor.ts';
import { ApiError, asyncHandler } from '../middleware/errorHandler.ts';
import {
  advisorSchema,
  articleSchema,
  bookingStatusSchema,
} from '../validators/schemas.ts';

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 100);
}

export const getAdminStats = asyncHandler(async (_req: Request, res: Response) => {
  const [
    totalUsers,
    totalProfiles,
    totalRecommendations,
    totalGoals,
    pendingBookings,
    totalArticles,
    totalAdvisors,
    recentUsers,
  ] = await Promise.all([
    User.countDocuments(),
    FinancialProfile.countDocuments(),
    Recommendation.countDocuments(),
    Goal.countDocuments(),
    Booking.countDocuments({ status: 'Pending' }),
    Article.countDocuments(),
    Advisor.countDocuments(),
    User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      totalProfiles,
      totalRecommendations,
      totalGoals,
      pendingBookings,
      totalArticles,
      totalAdvisors,
    },
    recentUsers,
  });
});

export const listAdminUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await User.find()
    .select('name email role createdAt')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, users });
});

export const listAdminArticles = asyncHandler(async (_req: Request, res: Response) => {
  const articles = await Article.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, articles });
});

export const createAdminArticle = asyncHandler(async (req: Request, res: Response) => {
  const parsed = articleSchema.parse(req.body);
  let slug = slugify(parsed.title);
  const exists = await Article.findOne({ slug }).lean();
  if (exists) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const article = await Article.create({ ...parsed, slug });
  res.status(201).json({ success: true, article });
});

export const updateAdminArticle = asyncHandler(async (req: Request, res: Response) => {
  const parsed = articleSchema.parse(req.body);
  const article = await Article.findByIdAndUpdate(
    req.params.id,
    parsed,
    { returnDocument: 'after', runValidators: true }
  );
  if (!article) {
    throw new ApiError(404, 'Article not found');
  }
  res.json({ success: true, article });
});

export const deleteAdminArticle = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Article.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Article not found');
  }
  res.json({ success: true });
});

export const listAdminAdvisors = asyncHandler(async (_req: Request, res: Response) => {
  const advisors = await Advisor.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, advisors });
});

export const createAdminAdvisor = asyncHandler(async (req: Request, res: Response) => {
  const parsed = advisorSchema.parse(req.body);
  const advisor = await Advisor.create({ ...parsed, isDemoProfile: true });
  res.status(201).json({ success: true, advisor });
});

export const updateAdminAdvisor = asyncHandler(async (req: Request, res: Response) => {
  const parsed = advisorSchema.parse(req.body);
  const advisor = await Advisor.findByIdAndUpdate(
    req.params.id,
    { ...parsed, isDemoProfile: true },
    { returnDocument: 'after', runValidators: true }
  );
  if (!advisor) {
    throw new ApiError(404, 'Advisor not found');
  }
  res.json({ success: true, advisor });
});

export const deleteAdminAdvisor = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Advisor.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Advisor not found');
  }
  res.json({ success: true });
});

export const listAdminBookings = asyncHandler(async (_req: Request, res: Response) => {
  const bookings = await Booking.find()
    .populate('userId', 'name email')
    .populate('advisorId', 'name specialization')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ success: true, bookings });
});

export const updateAdminBookingStatus = asyncHandler(async (req: Request, res: Response) => {
  const parsed = bookingStatusSchema.parse(req.body);
  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { status: parsed.status },
    { returnDocument: 'after', runValidators: true }
  )
    .populate('userId', 'name email')
    .populate('advisorId', 'name specialization')
    .lean();

  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  res.json({ success: true, booking });
});
