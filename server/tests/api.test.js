import { before, after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Destination } from '../models/Destination.js';
import { Package } from '../models/Package.js';
import { Trip } from '../models/Trip.js';
import { ItineraryItem } from '../models/ItineraryItem.js';
import { Booking } from '../models/Booking.js';
import { Review } from '../models/Review.js';

let server;
let baseUrl;
let travellerToken;
let providerToken;
let adminToken;
let destinationId;
let packageId;
let tripId;
let item1Id;
let item2Id;
let bookingId;

const apiFetch = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
};

describe('WanderCraft API Integration Tests', () => {
  before(async () => {
    const testUri =
      process.env.MONGO_URI_TEST ||
      process.env.MONGO_URI ||
      'mongodb://127.0.0.1:27017/wandercraft_test';

    await connectDB(testUri);
    await Promise.all([
      User.deleteMany({}),
      Destination.deleteMany({}),
      Package.deleteMany({}),
      Trip.deleteMany({}),
      ItineraryItem.deleteMany({}),
      Booking.deleteMany({}),
      Review.deleteMany({}),
    ]);

    const adminHash = await User.hashPassword('Admin@123');
    await User.create({
      name: 'Test Admin',
      email: 'admin@test.dev',
      passwordHash: adminHash,
      role: 'admin',
    });

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}/api`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  it('GET /api/health returns service status ok', async () => {
    const { status, body } = await apiFetch('/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
  });

  it('registers traveller & provider, blocks admin self-registration, and logs in admin', async () => {
    const adminAttempt = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Rogue Admin',
        email: 'rogue@test.dev',
        password: 'Password123',
        role: 'admin',
      }),
    });
    assert.equal(adminAttempt.status, 403);

    const travRes = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Traveller',
        email: 'trav@test.dev',
        password: 'Password123',
        role: 'traveller',
      }),
    });
    assert.equal(travRes.status, 201);
    travellerToken = travRes.body.token;

    const provRes = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Partner',
        email: 'prov@test.dev',
        password: 'Password123',
        role: 'provider',
        companyName: 'Alpine Guides',
      }),
    });
    assert.equal(provRes.status, 201);
    providerToken = provRes.body.token;

    const adminLogin = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@test.dev', password: 'Admin@123' }),
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.token;
  });

  it('enforces RBAC on destination creation and lets admin create a destination', async () => {
    const denied = await apiFetch('/destinations', {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({
        name: 'Kyoto',
        country: 'Japan',
        description: 'Historic temples and gardens in Japan.',
        category: 'Heritage',
        bestSeason: 'Spring',
        images: ['https://example.com/kyoto.jpg'],
      }),
    });
    assert.equal(denied.status, 403);

    const created = await apiFetch('/destinations', {
      method: 'POST',
      token: adminToken,
      body: JSON.stringify({
        name: 'Kyoto',
        country: 'Japan',
        description: 'Historic temples and gardens in Japan.',
        category: 'Heritage',
        bestSeason: 'Spring',
        images: ['https://example.com/kyoto.jpg'],
      }),
    });
    assert.equal(created.status, 201);
    destinationId = created.body.data._id;
  });

  it('lets provider create a package and public endpoints discover it', async () => {
    const createdPkg = await apiFetch('/packages', {
      method: 'POST',
      token: providerToken,
      body: JSON.stringify({
        destinationId,
        title: 'Kyoto Cultural Immersion',
        description: 'Guided 4-day heritage tour across Kyoto temples and tea houses.',
        durationDays: 4,
        price: 500,
        capacity: 4,
        inclusions: ['3 nights stay', 'Tea ceremony'],
        images: ['https://example.com/pkg.jpg'],
      }),
    });
    assert.equal(createdPkg.status, 201);
    packageId = createdPkg.body.data._id;

    const listRes = await apiFetch('/packages?category=Heritage');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
  });

  it('supports trip creation, day-wise itinerary items, and reordering', async () => {
    const tripRes = await apiFetch('/trips', {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({
        destinationId,
        title: 'My Kyoto Trip',
        startDate: '2027-04-01',
        endDate: '2027-04-04',
        travellers: { count: 2 },
      }),
    });
    assert.equal(tripRes.status, 201);
    tripId = tripRes.body.data._id;

    const i1 = await apiFetch(`/trips/${tripId}/itinerary`, {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({ dayNumber: 1, title: 'Arrive at Station', time: '10:00' }),
    });
    const i2 = await apiFetch(`/trips/${tripId}/itinerary`, {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({ dayNumber: 1, title: 'Gion Walk', time: '18:00' }),
    });
    assert.equal(i1.status, 201);
    assert.equal(i2.status, 201);
    item1Id = i1.body.data._id;
    item2Id = i2.body.data._id;

    const reorder = await apiFetch(`/trips/${tripId}/itinerary/reorder`, {
      method: 'PUT',
      token: travellerToken,
      body: JSON.stringify({
        items: [
          { _id: item2Id, dayNumber: 1, order: 0 },
          { _id: item1Id, dayNumber: 1, order: 1 },
        ],
      }),
    });
    assert.equal(reorder.status, 200);
    assert.equal(reorder.body.data[0]._id, item2Id);
  });

  it('validates capacity on booking, processes simulated payment, allows provider completion, and accepts review', async () => {
    // Exceed capacity (capacity is 4)
    const overbooked = await apiFetch('/bookings', {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({
        packageId,
        startDate: '2027-05-10',
        endDate: '2027-05-14',
        travellers: { count: 5 },
        simulatedPayment: { confirmPayment: true },
      }),
    });
    assert.equal(overbooked.status, 409);

    const booked = await apiFetch('/bookings', {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({
        packageId,
        startDate: '2027-05-10',
        endDate: '2027-05-14',
        travellers: { count: 2 },
        simulatedPayment: { confirmPayment: true, methodLabel: 'Simulated Demo Card' },
      }),
    });
    assert.equal(booked.status, 201);
    assert.equal(booked.body.data.totalAmount, 1000);
    assert.equal(booked.body.data.paymentStatus, 'Paid (Simulated)');
    assert.match(booked.body.data.bookingRef, /^WC-/);
    bookingId = booked.body.data._id;

    // Review should be blocked before completion
    const earlyReview = await apiFetch('/reviews', {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({ packageId, rating: 5, comment: 'Too early!' }),
    });
    assert.equal(earlyReview.status, 403);

    // Provider confirms then completes
    const confirmRes = await apiFetch(`/bookings/${bookingId}/status`, {
      method: 'PUT',
      token: providerToken,
      body: JSON.stringify({ status: 'Confirmed', providerNote: 'See you soon!' }),
    });
    assert.equal(confirmRes.status, 200);

    const completeRes = await apiFetch(`/bookings/${bookingId}/status`, {
      method: 'PUT',
      token: providerToken,
      body: JSON.stringify({ status: 'Completed' }),
    });
    assert.equal(completeRes.status, 200);

    const reviewRes = await apiFetch('/reviews', {
      method: 'POST',
      token: travellerToken,
      body: JSON.stringify({
        packageId,
        rating: 5,
        title: 'Wonderful!',
        comment: 'Well organized heritage circuit.',
      }),
    });
    assert.equal(reviewRes.status, 201);

    const reportsRes = await apiFetch('/admin/reports', { token: adminToken });
    assert.equal(reportsRes.status, 200);
    assert.equal(reportsRes.body.data.revenue.totalSimulatedRevenue, 1000);
  });
});
