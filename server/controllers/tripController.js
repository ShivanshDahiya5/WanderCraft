import { Trip } from '../models/Trip.js';
import { Destination } from '../models/Destination.js';
import { ItineraryItem } from '../models/ItineraryItem.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const verifyTripOwnership = async (tripId, user) => {
  const trip = await Trip.findById(tripId);
  if (!trip) {
    throw new ApiError(404, 'Trip not found.');
  }
  if (trip.userId.toString() !== user._id.toString() && user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to access this trip.');
  }
  return trip;
};

export const getMyTrips = asyncHandler(async (req, res) => {
  const trips = await Trip.find({ userId: req.user._id })
    .populate('destinationId', 'name country category bestSeason images')
    .sort({ startDate: 1, createdAt: -1 })
    .lean();

  const tripIds = trips.map((t) => t._id);
  const itemCounts = await ItineraryItem.aggregate([
    { $match: { tripId: { $in: tripIds } } },
    { $group: { _id: '$tripId', itemCount: { $sum: 1 } } },
  ]);

  const countMap = new Map(itemCounts.map((c) => [c._id.toString(), c.itemCount]));

  const enriched = trips.map((t) => ({
    ...t,
    itineraryCount: countMap.get(t._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    data: enriched,
  });
});

export const createTrip = asyncHandler(async (req, res) => {
  const { destinationId, title, startDate, endDate, travellers, notes } = req.body;

  const destination = await Destination.findById(destinationId);
  if (!destination) {
    throw new ApiError(404, 'Selected destination does not exist.');
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new ApiError(400, 'Valid start and end dates are required.');
  }
  if (end < start) {
    throw new ApiError(400, 'End date must be on or after start date.');
  }

  const trip = await Trip.create({
    userId: req.user._id,
    destinationId,
    title,
    startDate: start,
    endDate: end,
    travellers: {
      count: travellers?.count ?? Number(travellers) ?? 1,
      details: Array.isArray(travellers?.details) ? travellers.details : [],
    },
    notes: notes || '',
  });

  const populated = await Trip.findById(trip._id).populate(
    'destinationId',
    'name country category bestSeason images'
  );

  res.status(201).json({
    success: true,
    message: 'Trip created successfully.',
    data: populated,
  });
});

export const getTripById = asyncHandler(async (req, res) => {
  const trip = await verifyTripOwnership(req.params.id, req.user);
  await trip.populate(
    'destinationId',
    'name country region category bestSeason highlights images'
  );

  const itinerary = await ItineraryItem.find({ tripId: trip._id })
    .sort({ dayNumber: 1, order: 1, time: 1 })
    .lean();

  res.status(200).json({
    success: true,
    data: {
      ...trip.toObject(),
      itinerary,
    },
  });
});

export const updateTrip = asyncHandler(async (req, res) => {
  const trip = await verifyTripOwnership(req.params.id, req.user);

  const { destinationId, title, startDate, endDate, travellers, notes } = req.body;
  if (destinationId) {
    const dest = await Destination.findById(destinationId);
    if (!dest) throw new ApiError(404, 'Selected destination does not exist.');
    trip.destinationId = destinationId;
  }
  if (title !== undefined) trip.title = title;
  if (startDate !== undefined) trip.startDate = new Date(startDate);
  if (endDate !== undefined) trip.endDate = new Date(endDate);
  if (trip.endDate < trip.startDate) {
    throw new ApiError(400, 'End date must be on or after start date.');
  }
  if (travellers !== undefined) {
    trip.travellers = {
      count: travellers?.count ?? Number(travellers) ?? trip.travellers.count,
      details: Array.isArray(travellers?.details)
        ? travellers.details
        : trip.travellers.details,
    };
  }
  if (notes !== undefined) trip.notes = notes;

  await trip.save();
  await trip.populate('destinationId', 'name country category bestSeason images');

  res.status(200).json({
    success: true,
    message: 'Trip updated successfully.',
    data: trip,
  });
});

export const deleteTrip = asyncHandler(async (req, res) => {
  const trip = await verifyTripOwnership(req.params.id, req.user);
  await ItineraryItem.deleteMany({ tripId: trip._id });
  await trip.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Trip and its itinerary items deleted successfully.',
  });
});

export const addItineraryItem = asyncHandler(async (req, res) => {
  const trip = await verifyTripOwnership(req.params.id, req.user);
  const { dayNumber, title, location, notes, time, order, category } = req.body;

  let itemOrder = order;
  if (itemOrder === undefined || itemOrder === null) {
    const lastItem = await ItineraryItem.findOne({
      tripId: trip._id,
      dayNumber: Number(dayNumber),
    })
      .sort({ order: -1 })
      .lean();
    itemOrder = lastItem ? lastItem.order + 1 : 0;
  }

  const item = await ItineraryItem.create({
    tripId: trip._id,
    dayNumber: Number(dayNumber),
    title,
    location: location || '',
    notes: notes || '',
    time: time || '09:00',
    order: Number(itemOrder),
    category: category || 'Activity',
  });

  res.status(201).json({
    success: true,
    message: 'Itinerary item added.',
    data: item,
  });
});

export const updateItineraryItem = asyncHandler(async (req, res) => {
  const trip = await verifyTripOwnership(req.params.id, req.user);
  const item = await ItineraryItem.findOne({
    _id: req.params.itemId,
    tripId: trip._id,
  });

  if (!item) {
    throw new ApiError(404, 'Itinerary item not found.');
  }

  const fields = ['dayNumber', 'title', 'location', 'notes', 'time', 'order', 'category'];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      item[field] = req.body[field];
    }
  }

  await item.save();
  res.status(200).json({
    success: true,
    message: 'Itinerary item updated.',
    data: item,
  });
});

export const deleteItineraryItem = asyncHandler(async (req, res) => {
  const trip = await verifyTripOwnership(req.params.id, req.user);
  const item = await ItineraryItem.findOneAndDelete({
    _id: req.params.itemId,
    tripId: trip._id,
  });

  if (!item) {
    throw new ApiError(404, 'Itinerary item not found.');
  }

  res.status(200).json({
    success: true,
    message: 'Itinerary item removed.',
  });
});

export const reorderItineraryItems = asyncHandler(async (req, res) => {
  const trip = await verifyTripOwnership(req.params.id, req.user);
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(400, 'An array of items to reorder is required.');
  }

  const bulkOps = items.map((entry) => ({
    updateOne: {
      filter: { _id: entry._id, tripId: trip._id },
      update: {
        $set: {
          dayNumber: Number(entry.dayNumber),
          order: Number(entry.order),
        },
      },
    },
  }));

  await ItineraryItem.bulkWrite(bulkOps);

  const updatedItinerary = await ItineraryItem.find({ tripId: trip._id })
    .sort({ dayNumber: 1, order: 1, time: 1 })
    .lean();

  res.status(200).json({
    success: true,
    message: 'Itinerary order updated.',
    data: updatedItinerary,
  });
});
