import { Review } from '../models/Review.js';
import { Package } from '../models/Package.js';
import { Booking } from '../models/Booking.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const recalculatePackageRating = async (packageId) => {
  const stats = await Review.aggregate([
    { $match: { packageId } },
    {
      $group: {
        _id: '$packageId',
        ratingAverage: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const ratingAverage = stats[0]
    ? Math.round(stats[0].ratingAverage * 10) / 10
    : 0;
  const reviewCount = stats[0]?.reviewCount || 0;

  await Package.findByIdAndUpdate(packageId, { ratingAverage, reviewCount });
};

export const getPackageReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ packageId: req.params.packageId })
    .populate('userId', 'name')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: reviews,
  });
});

export const createReview = asyncHandler(async (req, res) => {
  const { packageId, rating, title, comment } = req.body;

  const pkg = await Package.findById(packageId);
  if (!pkg) {
    throw new ApiError(404, 'Package not found.');
  }

  const completedBooking = await Booking.findOne({
    userId: req.user._id,
    packageId: pkg._id,
    status: 'Completed',
  });

  if (!completedBooking) {
    throw new ApiError(
      403,
      'You can only submit a review after completing a booking for this package.'
    );
  }

  const existing = await Review.findOne({
    userId: req.user._id,
    packageId: pkg._id,
  });
  if (existing) {
    throw new ApiError(409, 'You have already reviewed this package.');
  }

  const review = await Review.create({
    userId: req.user._id,
    packageId: pkg._id,
    bookingId: completedBooking._id,
    rating: Number(rating),
    title: title || '',
    comment,
  });

  await recalculatePackageRating(pkg._id);

  const populated = await Review.findById(review._id).populate('userId', 'name');
  res.status(201).json({
    success: true,
    message: 'Thank you for your review!',
    data: populated,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }

  const isOwner = review.userId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only delete your own reviews.');
  }

  const packageId = review.packageId;
  await review.deleteOne();
  await recalculatePackageRating(packageId);

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully.',
  });
});
