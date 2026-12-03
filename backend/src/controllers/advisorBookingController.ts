import { Request, Response } from 'express';
import { Advisor } from '../models/Advisor.ts';
import { Booking } from '../models/Booking.ts';
import { AuthenticatedRequest } from '../middleware/auth.ts';
import { ApiError, asyncHandler } from '../middleware/errorHandler.ts';
import { bookingCreateSchema } from '../validators/schemas.ts';

export const listAdvisors = asyncHandler(async (_req: Request, res: Response) => {
  const advisors = await Advisor.find({ active: true }).sort({ name: 1 }).lean();
  res.json({
    success: true,
    advisors,
    demoNotice:
      'Demonstration feature only: sample advisor profiles are illustrative and do not represent live regulated advisory appointments.',
  });
});

export const listUserBookings = asyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const bookings = await Booking.find({ userId: req.user!.id })
      .populate('advisorId', 'name specialization avatarUrl')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, bookings });
  }
);

export const createBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const parsed = bookingCreateSchema.parse(req.body);
  const advisor = await Advisor.findOne({ _id: parsed.advisorId, active: true });
  if (!advisor) {
    throw new ApiError(404, 'Selected demo advisor was not found.');
  }

  if (!advisor.availableSlots.includes(parsed.timeSlot)) {
    throw new ApiError(400, 'Selected time slot is not available for this advisor.');
  }

  const booking = await Booking.create({
    userId: req.user!.id,
    advisorId: advisor._id,
    preferredDate: parsed.preferredDate,
    timeSlot: parsed.timeSlot,
    topic: parsed.topic,
    notes: parsed.notes,
    status: 'Pending',
    isDemoBooking: true,
  });

  const populated = await Booking.findById(booking._id)
    .populate('advisorId', 'name specialization avatarUrl')
    .lean();

  res.status(201).json({
    success: true,
    booking: populated,
  });
});

export const cancelBooking = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const booking = await Booking.findOne({ _id: req.params.id, userId: req.user!.id });
  if (!booking) {
    throw new ApiError(404, 'Booking request not found.');
  }
  booking.status = 'Cancelled';
  await booking.save();
  res.json({ success: true, booking });
});
