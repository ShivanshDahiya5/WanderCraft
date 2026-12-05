import crypto from 'crypto';
import { Booking } from '../models/Booking.js';
import { Package } from '../models/Package.js';
import { Review } from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateBookingRef } from '../utils/generateToken.js';

export const createBooking = asyncHandler(async (req, res) => {
  const {
    packageId,
    startDate,
    endDate,
    travellers,
    specialRequests,
    simulatedPayment,
  } = req.body;

  const pkg = await Package.findById(packageId);
  if (!pkg) {
    throw new ApiError(404, 'Package not found.');
  }
  if (pkg.status !== 'active') {
    throw new ApiError(400, 'This package is currently inactive and cannot be booked.');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new ApiError(400, 'Valid startDate and endDate are required.');
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (start < today) {
    throw new ApiError(400, 'Booking start date cannot be in the past.');
  }
  if (end < start) {
    throw new ApiError(400, 'End date must be on or after start date.');
  }

  const travellerCount = Number(travellers?.count ?? travellers ?? 1);
  if (!Number.isInteger(travellerCount) || travellerCount < 1) {
    throw new ApiError(400, 'At least 1 traveller is required.');
  }

  // Validate overlapping capacity for active bookings
  const overlapping = await Booking.aggregate([
    {
      $match: {
        packageId: pkg._id,
        status: { $in: ['Pending', 'Confirmed'] },
        startDate: { $lte: end },
        endDate: { $gte: start },
      },
    },
    {
      $group: {
        _id: null,
        bookedSeats: { $sum: '$travellers.count' },
      },
    },
  ]);

  const bookedSeats = overlapping[0]?.bookedSeats || 0;
  const remainingCapacity = pkg.capacity - bookedSeats;

  if (travellerCount > remainingCapacity) {
    throw new ApiError(
      409,
      remainingCapacity <= 0
        ? 'No capacity remaining for the selected dates.'
        : `Only ${remainingCapacity} spot(s) remaining for the selected dates.`
    );
  }

  const totalAmount = pkg.price * travellerCount;

  // Simulated payment step (never stores card numbers or CVV)
  const isSimulatedPaid = Boolean(simulatedPayment?.confirmPayment);
  if (!isSimulatedPaid) {
    throw new ApiError(
      400,
      'Please confirm the simulated payment step to submit your booking.'
    );
  }

  const bookingRef = generateBookingRef();
  const simulatedTxnId = `SIM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const booking = await Booking.create({
    userId: req.user._id,
    packageId: pkg._id,
    startDate: start,
    endDate: end,
    travellers: {
      count: travellerCount,
      details: Array.isArray(travellers?.details) ? travellers.details : [],
    },
    totalAmount,
    status: 'Pending',
    paymentStatus: 'Paid (Simulated)',
    paymentMeta: {
      methodLabel: simulatedPayment?.methodLabel || 'Simulated Demo Checkout',
      simulatedTxnId,
      paidAt: new Date(),
    },
    specialRequests: specialRequests || '',
    bookingRef,
  });

  const populated = await Booking.findById(booking._id)
    .populate({
      path: 'packageId',
      select: 'title price durationDays images packageType destinationId providerId',
      populate: [
        { path: 'destinationId', select: 'name country category' },
        { path: 'providerId', select: 'name profile.companyName email' },
      ],
    })
    .populate('userId', 'name email');

  res.status(201).json({
    success: true,
    message: 'Booking request submitted with simulated payment.',
    data: populated,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ userId: req.user._id })
    .populate({
      path: 'packageId',
      select: 'title price durationDays images packageType destinationId providerId',
      populate: [
        { path: 'destinationId', select: 'name country category' },
        { path: 'providerId', select: 'name profile.companyName' },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();

  const userReviews = await Review.find({ userId: req.user._id })
    .select('packageId')
    .lean();
  const reviewedSet = new Set(userReviews.map((r) => r.packageId.toString()));

  const enriched = bookings.map((b) => ({
    ...b,
    hasReviewed: b.packageId ? reviewedSet.has(b.packageId._id.toString()) : false,
  }));

  res.status(200).json({
    success: true,
    data: enriched,
  });
});

export const getProviderBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const providerPackages = await Package.find({ providerId: req.user._id })
    .select('_id')
    .lean();
  const packageIds = providerPackages.map((p) => p._id);

  const filter = { packageId: { $in: packageIds } };
  if (status && status !== 'All') {
    filter.status = status;
  }

  const bookings = await Booking.find(filter)
    .populate('userId', 'name email profile.phone')
    .populate({
      path: 'packageId',
      select: 'title price durationDays destinationId',
      populate: { path: 'destinationId', select: 'name country' },
    })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: bookings,
  });
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate({
      path: 'packageId',
      populate: [
        { path: 'destinationId', select: 'name country category bestSeason images' },
        { path: 'providerId', select: 'name email profile.companyName profile.phone' },
      ],
    })
    .populate('userId', 'name email profile.phone');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isTravellerOwner =
    booking.userId?._id?.toString() === req.user._id.toString();
  const isProviderOwner =
    booking.packageId?.providerId?._id?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isTravellerOwner && !isProviderOwner && !isAdmin) {
    throw new ApiError(403, 'You do not have permission to view this booking.');
  }

  res.status(200).json({
    success: true,
    data: booking,
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isOwner = booking.userId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only cancel your own bookings.');
  }

  if (!['Pending', 'Confirmed'].includes(booking.status)) {
    throw new ApiError(
      400,
      `Bookings with status '${booking.status}' cannot be cancelled.`
    );
  }

  booking.status = 'Cancelled';
  if (booking.paymentStatus === 'Paid (Simulated)') {
    booking.paymentStatus = 'Refunded';
  }
  await booking.save();

  res.status(200).json({
    success: true,
    message: 'Booking cancelled and simulated payment marked as Refunded.',
    data: booking,
  });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, providerNote } = req.body;
  const booking = await Booking.findById(req.params.id).populate('packageId');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isProviderOwner =
    booking.packageId?.providerId?.toString() === req.user._id.toString();
  if (!isProviderOwner && req.user.role !== 'admin') {
    throw new ApiError(
      403,
      'You can only manage booking requests for your own packages.'
    );
  }

  const allowedTransitions = {
    Pending: ['Confirmed', 'Rejected'],
    Confirmed: ['Completed', 'Cancelled'],
  };

  const validNext = allowedTransitions[booking.status] || [];
  if (!validNext.includes(status)) {
    throw new ApiError(
      400,
      `Cannot transition booking from '${booking.status}' to '${status}'.`
    );
  }

  booking.status = status;
  if (providerNote !== undefined) {
    booking.providerNote = providerNote;
  }

  if (
    (status === 'Rejected' || status === 'Cancelled') &&
    booking.paymentStatus === 'Paid (Simulated)'
  ) {
    booking.paymentStatus = 'Refunded';
  }

  await booking.save();

  res.status(200).json({
    success: true,
    message: `Booking marked as ${status}.`,
    data: booking,
  });
});
