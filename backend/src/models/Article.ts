import mongoose, { Document, Schema } from 'mongoose';

export const ARTICLE_CATEGORIES = [
  'Investment Basics',
  'Fixed Deposits',
  'Mutual Funds',
  'Stock Market',
  'Bonds',
  'Gold',
  'Risk Management',
  'Financial Planning',
  'SIP and Compounding',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export interface IArticle extends Document {
  title: string;
  slug: string;
  category: ArticleCategory;
  summary: string;
  content: string;
  readTimeMinutes: number;
  published: boolean;
  authorName: string;
  createdAt: Date;
  updatedAt: Date;
}

const articleSchema = new Schema<IArticle>(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: {
      type: String,
      enum: ARTICLE_CATEGORIES,
      required: true,
    },
    summary: { type: String, required: true, trim: true, maxlength: 400 },
    content: { type: String, required: true },
    readTimeMinutes: { type: Number, default: 4, min: 1, max: 30 },
    published: { type: Boolean, default: true },
    authorName: { type: String, default: 'WealthWise Editorial Team', trim: true },
  },
  { timestamps: true }
);

export const Article = mongoose.model<IArticle>('Article', articleSchema);
