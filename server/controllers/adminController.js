import { User } from '../models/User.js';
import { Destination } from '../models/Destination.js';
import { Package } from '../models/Package.js';
import { Booking } from '../models/Booking.js';
import { Trip } from '../models/Trip.js';
import { Review } from '../models/Review.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAdminReports = asyncHandler(async (_req, res) => {
  const [
    usersByRole,
    totalDestinations,
    packagesByStatus,
    bookingsByStatus,
    revenueStats,
    totalTrips,
    totalReviews,
    topPackages,
    recentBookings,
  ] = await Promise.all([
    User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]),
    Destination.countDocuments(),
    Package.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Booking.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
    ]),
    Booking.aggregate([
      {
        $match: {
          status: { $in: ['Confirmed', 'Completed'] },
          paymentStatus: 'Paid (Simulated)',
        },
      },
      {
        $group: {
          _id: null,
          totalSimulatedRevenue: { $sum: '$totalAmount' },
          paidBookingsCount: { $sum: 1 },
        },
      },
    ]),
    Trip.countDocuments(),
    Review.countDocuments(),
    Booking.aggregate([
      {
        $group: {
          _id: '$packageId',
          bookingCount: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { bookingCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'packages',
          localField: '_id',
          foreignField: '_id',
          as: 'package',
        },
      },
      { $unwind: '$package' },
      {
        $project: {
          _id: '$package._id',
          title: '$package.title',
          price: '$package.price',
          bookingCount: 1,
          revenue: 1,
        },
      },
    ]),
    Booking.find()
      .populate('userId', 'name email')
      .populate('packageId', 'title')
      .sort({ createdAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const roleMap = Object.fromEntries(usersByRole.map((u) => [u._id, u.count]));
  const pkgStatusMap = Object.fromEntries(packagesByStatus.map((p) => [p._id, p.count]));
  const bookingStatusMap = Object.fromEntries(
    bookingsByStatus.map((b) => [b._id, { count: b.count, amount: b.amount }])
  );

  res.status(200).json({
    success: true,
    data: {
      users: {
        total: (roleMap.traveller || 0) + (roleMap.provider || 0) + (roleMap.admin || 0),
        travellers: roleMap.traveller || 0,
        providers: roleMap.provider || 0,
        admins: roleMap.admin || 0,
      },
      destinations: totalDestinations,
      packages: {
        active: pkgStatusMap.active || 0,
        inactive: pkgStatusMap.inactive || 0,
        total: (pkgStatusMap.active || 0) + (pkgStatusMap.inactive || 0),
      },
      bookings: {
        byStatus: bookingStatusMap,
        total: bookingsByStatus.reduce((acc, b) => acc + b.count, 0),
      },
      revenue: {
        totalSimulatedRevenue: revenueStats[0]?.totalSimulatedRevenue || 0,
        paidBookingsCount: revenueStats[0]?.paidBookingsCount || 0,
      },
      trips: totalTrips,
      reviews: totalReviews,
      topPackages,
      recentBookings,
    },
  });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { q, role } = req.query;
  const filter = {};
  if (role && role !== 'All') filter.role = role;
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  res.status(200).json({
    success: true,
    data: users,
  });
});

export const updateUserByAdmin = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (user._id.toString() === req.user._id.toString()) {
    if (isActive === false) {
      throw new ApiError(400, 'You cannot deactivate your own admin account.');
    }
    if (role && role !== 'admin') {
      throw new ApiError(400, 'You cannot downgrade your own admin role.');
    }
  }

  if (role && ['traveller', 'provider', 'admin'].includes(role)) {
    user.role = role;
  }
  if (typeof isActive === 'boolean') {
    user.isActive = isActive;
  }

  await user.save();
  res.status(200).json({
    success: true,
    message: 'User updated successfully.',
    data: user,
  });
});

export const getAllPackagesAdmin = asyncHandler(async (req, res) => {
  const { q, status } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.status = status;
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const packages = await Package.find(filter)
    .populate('destinationId', 'name country category')
    .populate('providerId', 'name email profile.companyName')
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: packages,
  });
});

export const updatePackageStatusAdmin = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive'].includes(status)) {
    throw new ApiError(400, 'Status must be active or inactive.');
  }

  const pkg = await Package.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  )
    .populate('destinationId', 'name country')
    .populate('providerId', 'name profile.companyName');

  if (!pkg) {
    throw new ApiError(404, 'Package not found.');
  }

  res.status(200).json({
    success: true,
    message: `Package marked as ${status}.`,
    data: pkg,
  });
});

export const getAllBookingsAdmin = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.status = status;
  if (q && q.trim()) {
    filter.bookingRef = new RegExp(q.trim(), 'i');
  }

  const bookings = await Booking.find(filter)
    .populate('userId', 'name email')
    .populate({
      path: 'packageId',
      select: 'title price destinationId providerId',
      populate: [
        { path: 'destinationId', select: 'name country' },
        { path: 'providerId', select: 'name profile.companyName' },
      ],
    })
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    success: true,
    data: bookings,
  });
});

export const overrideBookingAdmin = asyncHandler(async (req, res) => {
  const { status, paymentStatus, providerNote } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (status) booking.status = status;
  if (paymentStatus) booking.paymentStatus = paymentStatus;
  if (providerNote !== undefined) booking.providerNote = providerNote;

  await booking.save();
  res.status(200).json({
    success: true,
    message: 'Booking updated by admin override.',
    data: booking,
  });
});
