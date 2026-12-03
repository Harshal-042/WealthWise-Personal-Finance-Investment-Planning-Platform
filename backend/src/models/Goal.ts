import mongoose, { Document, Schema, Types } from 'mongoose';

export type GoalCategory =
  | 'Emergency Fund'
  | 'Higher Education'
  | 'Buying a House'
  | 'Retirement'
  | 'Travel'
  | 'Other';

export interface IGoal extends Document {
  userId: Types.ObjectId;
  title: string;
  category: GoalCategory;
  targetAmount: number;
  currentSavedAmount: number;
  monthlyContribution: number;
  targetDate: Date;
  contributions: Array<{
    amount: number;
    note?: string;
    date: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const goalSchema = new Schema<IGoal>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    category: {
      type: String,
      enum: [
        'Emergency Fund',
        'Higher Education',
        'Buying a House',
        'Retirement',
        'Travel',
        'Other',
      ],
      required: true,
    },
    targetAmount: { type: Number, required: true, min: 500 },
    currentSavedAmount: { type: Number, default: 0, min: 0 },
    monthlyContribution: { type: Number, default: 0, min: 0 },
    targetDate: { type: Date, required: true },
    contributions: [
      {
        amount: { type: Number, required: true, min: 1 },
        note: { type: String, trim: true, maxlength: 160 },
        date: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

export const Goal = mongoose.model<IGoal>('Goal', goalSchema);
