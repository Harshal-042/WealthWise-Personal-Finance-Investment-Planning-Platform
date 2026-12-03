import mongoose, { Document, Schema, Types } from 'mongoose';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed (Demo)'
  | 'Completed (Demo)'
  | 'Cancelled';

export interface IBooking extends Document {
  userId: Types.ObjectId;
  advisorId: Types.ObjectId;
  preferredDate: string;
  timeSlot: string;
  topic: string;
  notes: string;
  status: BookingStatus;
  isDemoBooking: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    advisorId: {
      type: Schema.Types.ObjectId,
      ref: 'Advisor',
      required: true,
    },
    preferredDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    topic: { type: String, required: true, trim: true, maxlength: 140 },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed (Demo)', 'Completed (Demo)', 'Cancelled'],
      default: 'Pending',
    },
    isDemoBooking: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
