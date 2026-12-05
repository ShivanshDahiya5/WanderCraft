import { Destination } from '../models/Destination.js';
import { Package } from '../models/Package.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDestinations = asyncHandler(async (req, res) => {
  const { q, category, bestSeason, featured, page = 1, limit = 12 } = req.query;

  const filter = {};
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { name: regex },
      { country: regex },
      { region: regex },
      { description: regex },
    ];
  }
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (bestSeason && bestSeason !== 'All') {
    filter.bestSeason = new RegExp(bestSeason.trim(), 'i');
  }
  if (featured === 'true') {
    filter.featured = true;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [destinations, total] = await Promise.all([
    Destination.find(filter)
      .sort({ featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Destination.countDocuments(filter),
  ]);

  const destIds = destinations.map((d) => d._id);
  const pkgStats = await Package.aggregate([
    { $match: { destinationId: { $in: destIds }, status: 'active' } },
    {
      $group: {
        _id: '$destinationId',
        packageCount: { $sum: 1 },
        startingPrice: { $min: '$price' },
      },
    },
  ]);

  const statsMap = new Map(
    pkgStats.map((s) => [s._id.toString(), { packageCount: s.packageCount, startingPrice: s.startingPrice }])
  );

  const enriched = destinations.map((d) => {
    const stat = statsMap.get(d._id.toString()) || { packageCount: 0, startingPrice: null };
    return { ...d, ...stat };
  });

  res.status(200).json({
    success: true,
    data: enriched,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getDestinationById = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id).lean();
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }

  const packages = await Package.find({
    destinationId: destination._id,
    status: 'active',
  })
    .populate('providerId', 'name profile.companyName')
    .sort({ ratingAverage: -1, price: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: {
      ...destination,
      packages,
    },
  });
});

export const createDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Destination created successfully.',
    data: destination,
  });
});

export const updateDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true }
  );
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }
  res.status(200).json({
    success: true,
    message: 'Destination updated successfully.',
    data: destination,
  });
});

export const deleteDestination = asyncHandler(async (req, res) => {
  const destination = await Destination.findById(req.params.id);
  if (!destination) {
    throw new ApiError(404, 'Destination not found.');
  }

  const linkedPackages = await Package.countDocuments({ destinationId: destination._id });
  if (linkedPackages > 0) {
    throw new ApiError(
      409,
      `Cannot delete destination with ${linkedPackages} linked package(s). Remove or reassign packages first.`
    );
  }

  await destination.deleteOne();
  res.status(200).json({
    success: true,
    message: 'Destination deleted successfully.',
  });
});
