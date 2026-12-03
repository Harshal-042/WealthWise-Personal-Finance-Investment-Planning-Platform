import mongoose, { Document, Schema } from 'mongoose';

export interface IAdvisor extends Document {
  name: string;
  specialization: string;
  experienceYears: number;
  bio: string;
  avatarUrl: string;
  availableSlots: string[];
  isDemoProfile: boolean;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const advisorSchema = new Schema<IAdvisor>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    specialization: { type: String, required: true, trim: true, maxlength: 120 },
    experienceYears: { type: Number, required: true, min: 1, max: 50 },
    bio: { type: String, required: true, trim: true, maxlength: 600 },
    avatarUrl: { type: String, default: '' },
    availableSlots: [{ type: String, trim: true }],
    isDemoProfile: { type: Boolean, default: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Advisor = mongoose.model<IAdvisor>('Advisor', advisorSchema);
