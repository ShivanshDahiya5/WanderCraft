import { Package } from '../models/Package.js';
import { Destination } from '../models/Destination.js';
import { Review } from '../models/Review.js';
import { Booking } from '../models/Booking.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPackages = asyncHandler(async (req, res) => {
  const {
    q,
    destinationId,
    category,
    bestSeason,
    packageType,
    minPrice,
    maxPrice,
    minRating,
    sort = 'newest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = { status: 'active' };

  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { inclusions: regex }];
  }

  if (destinationId) {
    filter.destinationId = destinationId;
  }

  if (packageType && packageType !== 'All') {
    filter.packageType = packageType;
  }

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  if (minRating) {
    filter.ratingAverage = { $gte: Number(minRating) };
  }

  // Filter by destination category or bestSeason if supplied
  if ((category && category !== 'All') || (bestSeason && bestSeason !== 'All')) {
    const destFilter = {};
    if (category && category !== 'All') destFilter.category = category;
    if (bestSeason && bestSeason !== 'All') {
      destFilter.bestSeason = new RegExp(bestSeason.trim(), 'i');
    }
    const matchingDestinations = await Destination.find(destFilter).select('_id').lean();
    const destIds = matchingDestinations.map((d) => d._id);

    if (filter.destinationId) {
      const requested = filter.destinationId.toString();
      if (!destIds.some((id) => id.toString() === requested)) {
        return res.status(200).json({
          success: true,
          data: [],
          pagination: { total: 0, page: 1, limit: Number(limit) || 12, pages: 0 },
        });
      }
    } else {
      filter.destinationId = { $in: destIds };
    }
  }

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingAverage: -1, reviewCount: -1 },
    newest: { createdAt: -1 },
  };
  const sortOption = sortMap[sort] || sortMap.newest;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [packages, total] = await Promise.all([
    Package.find(filter)
      .populate('destinationId', 'name country category bestSeason images')
      .populate('providerId', 'name profile.companyName')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Package.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: packages,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getMyPackages = asyncHandler(async (req, res) => {
  const packages = await Package.find({ providerId: req.user._id })
    .populate('destinationId', 'name country category bestSeason')
    .sort({ createdAt: -1 })
    .lean();

  const pkgIds = packages.map((p) => p._id);
  const bookingCounts = await Booking.aggregate([
    { $match: { packageId: { $in: pkgIds } } },
    {
      $group: {
        _id: '$packageId',
        totalBookings: { $sum: 1 },
        pendingBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
        },
        confirmedRevenue: {
          $sum: {
            $cond: [
              { $in: ['$status', ['Confirmed', 'Completed']] },
              '$totalAmount',
              0,
            ],
          },
        },
      },
    },
  ]);

  const countMap = new Map(bookingCounts.map((b) => [b._id.toString(), b]));

  const enriched = packages.map((pkg) => ({
    ...pkg,
    stats: countMap.get(pkg._id.toString()) || {
      totalBookings: 0,
      pendingBookings: 0,
      confirmedRevenue: 0,
    },
  }));

  res.status(200).json({
    success: true,
    data: enriched,
  });
});

export const getPackageById = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id)
    .populate('destinationId', 'name country region category bestSeason highlights images')
    .populate('providerId', 'name email profile.companyName profile.bio')
    .lean();

  if (!pkg) {
    throw new ApiError(404, 'Package not found.');
  }

  const isOwnerOrAdmin =
    req.user &&
    (req.user.role === 'admin' ||
      pkg.providerId?._id?.toString() === req.user._id.toString());

  if (pkg.status !== 'active' && !isOwnerOrAdmin) {
    throw new ApiError(404, 'Package is currently unavailable.');
  }

  const reviews = await Review.find({ packageId: pkg._id })
    .populate('userId', 'name')
    .sort({ createdAt: -1 })
    .lean();

  let availability = {
    capacity: pkg.capacity,
    bookedSeats: 0,
    remainingSeats: pkg.capacity,
  };

  if (req.query.startDate && req.query.endDate) {
    const start = new Date(req.query.startDate);
    const end = new Date(req.query.endDate);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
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
      availability = {
        capacity: pkg.capacity,
        bookedSeats,
        remainingSeats: Math.max(0, pkg.capacity - bookedSeats),
      };
    }
  }

  res.status(200).json({
    success: true,
    data: {
      ...pkg,
      reviews,
      availability,
    },
  });
});

export const createPackage = asyncHandler(async (req, res) => {
  const { destinationId } = req.body;
  const destination = await Destination.findById(destinationId);
  if (!destination) {
    throw new ApiError(404, 'Selected destination does not exist.');
  }

  const providerId =
    req.user.role === 'admin' && req.body.providerId
      ? req.body.providerId
      : req.user._id;

  const pkg = await Package.create({
    ...req.body,
    providerId,
  });

  const populated = await Package.findById(pkg._id)
    .populate('destinationId', 'name country category bestSeason')
    .populate('providerId', 'name profile.companyName');

  res.status(201).json({
    success: true,
    message: 'Package created successfully.',
    data: populated,
  });
});

export const updatePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) {
    throw new ApiError(404, 'Package not found.');
  }

  const isOwner = pkg.providerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only update your own packages.');
  }

  if (req.body.destinationId) {
    const dest = await Destination.findById(req.body.destinationId);
    if (!dest) {
      throw new ApiError(404, 'Selected destination does not exist.');
    }
  }

  const allowedFields = [
    'destinationId',
    'title',
    'description',
    'packageType',
    'durationDays',
    'inclusions',
    'price',
    'capacity',
    'images',
    'status',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      pkg[field] = req.body[field];
    }
  }

  await pkg.save();
  const updated = await Package.findById(pkg._id)
    .populate('destinationId', 'name country category bestSeason')
    .populate('providerId', 'name profile.companyName');

  res.status(200).json({
    success: true,
    message: 'Package updated successfully.',
    data: updated,
  });
});

export const deletePackage = asyncHandler(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) {
    throw new ApiError(404, 'Package not found.');
  }

  const isOwner = pkg.providerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'You can only delete your own packages.');
  }

  const activeBookings = await Booking.countDocuments({
    packageId: pkg._id,
    status: { $in: ['Pending', 'Confirmed'] },
  });

  if (activeBookings > 0) {
    throw new ApiError(
      409,
      `Cannot delete package with ${activeBookings} active booking(s). Set status to inactive instead.`
    );
  }

  await pkg.deleteOne();
  res.status(200).json({
    success: true,
    message: 'Package deleted successfully.',
  });
});
