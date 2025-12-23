import mongoose from 'mongoose';
import Event from '@/database/event.model';
import Booking, { IBooking } from '@/database/booking.model';
import { connect, closeDatabase, clearDatabase } from '../setup/mongodb-memory-server';

describe('Booking Model', () => {
  let testEventId: mongoose.Types.ObjectId;

  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  afterEach(async () => {
    await clearDatabase();
  });

  beforeEach(async () => {
    // Create a test event for booking references
    const event = await Event.create({
      title: 'Test Event',
      description: 'Test description',
      overview: 'Test overview',
      image: 'https://example.com/image.jpg',
      venue: 'Test Venue',
      location: 'Test Location',
      date: '2024-12-25',
      time: '14:30',
      mode: 'online',
      audience: 'Developers',
      agenda: ['Registration', 'Talk'],
      organizer: 'Test Organizer',
      tags: ['test'],
    });
    testEventId = event._id as mongoose.Types.ObjectId;
  });

  describe('Schema Validation', () => {
    it('should create a valid booking with all required fields', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const savedBooking = await booking.save();

      expect(savedBooking._id).toBeDefined();
      expect(savedBooking.eventId).toEqual(testEventId);
      expect(savedBooking.email).toBe('user@example.com');
      expect(savedBooking.createdAt).toBeDefined();
      expect(savedBooking.updatedAt).toBeDefined();
    });

    it('should fail validation when eventId is missing', async () => {
      const booking = new Booking({
        email: 'user@example.com',
      });

      await expect(booking.save()).rejects.toThrow();
    });

    it('should fail validation when email is missing', async () => {
      const booking = new Booking({
        eventId: testEventId,
      });

      await expect(booking.save()).rejects.toThrow();
    });

    it('should convert email to lowercase', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'USER@EXAMPLE.COM',
      });

      const savedBooking = await booking.save();
      expect(savedBooking.email).toBe('user@example.com');
    });

    it('should trim whitespace from email', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: '  user@example.com  ',
      });

      const savedBooking = await booking.save();
      expect(savedBooking.email).toBe('user@example.com');
    });
  });

  describe('Email Validation', () => {
    it('should accept valid email addresses', async () => {
      const validEmails = [
        'user@example.com',
        'test.user@example.com',
        'test+tag@example.co.uk',
        'user123@test-domain.com',
        'firstname.lastname@company.org',
      ];

      for (const email of validEmails) {
        const booking = new Booking({
          eventId: testEventId,
          email,
        });

        const savedBooking = await booking.save();
        expect(savedBooking.email).toBe(email.toLowerCase());

        // Clean up for next iteration
        await Booking.deleteOne({ _id: savedBooking._id });
      }
    });

    it('should reject invalid email addresses', async () => {
      const invalidEmails = [
        'invalid-email',
        '@example.com',
        'user@',
        'user@.com',
        'user @example.com',
        'user@exam ple.com',
        'user',
        '',
      ];

      for (const email of invalidEmails) {
        const booking = new Booking({
          eventId: testEventId,
          email,
        });

        await expect(booking.save()).rejects.toThrow();
      }
    });

    it('should reject email without @ symbol', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'userexample.com',
      });

      await expect(booking.save()).rejects.toThrow('Please provide a valid email address');
    });

    it('should reject email without domain', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'user@',
      });

      await expect(booking.save()).rejects.toThrow('Please provide a valid email address');
    });

    it('should reject email without local part', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: '@example.com',
      });

      await expect(booking.save()).rejects.toThrow('Please provide a valid email address');
    });
  });

  describe('Event Reference Validation', () => {
    it('should validate that referenced event exists', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const savedBooking = await booking.save();
      expect(savedBooking).toBeDefined();
    });

    it('should reject booking for non-existent event', async () => {
      const nonExistentEventId = new mongoose.Types.ObjectId();
      const booking = new Booking({
        eventId: nonExistentEventId,
        email: 'user@example.com',
      });

      await expect(booking.save()).rejects.toThrow(`Event with ID ${nonExistentEventId} does not exist`);
    });

    it('should handle invalid ObjectId format', async () => {
      const booking = new Booking({
        eventId: 'invalid-id' as any,
        email: 'user@example.com',
      });

      await expect(booking.save()).rejects.toThrow();
    });

    it('should allow booking for existing event', async () => {
      const event = await Event.findById(testEventId);
      expect(event).toBeDefined();

      const booking = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const savedBooking = await booking.save();
      expect(savedBooking.eventId).toEqual(testEventId);
    });

    it('should only validate eventId when modified', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'user@example.com',
      });

      // Update email only (not eventId)
      booking.email = 'newemail@example.com';
      const updated = await booking.save();

      expect(updated.email).toBe('newemail@example.com');
      expect(updated.eventId).toEqual(testEventId);
    });
  });

  describe('Unique Booking Constraint', () => {
    it('should prevent duplicate bookings for same event and email', async () => {
      const booking1 = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      await booking1.save();

      const booking2 = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      await expect(booking2.save()).rejects.toThrow();
    });

    it('should allow same email for different events', async () => {
      // Create second event
      const event2 = await Event.create({
        title: 'Second Event',
        description: 'Second description',
        overview: 'Second overview',
        image: 'https://example.com/image2.jpg',
        venue: 'Second Venue',
        location: 'Second Location',
        date: '2024-12-26',
        time: '15:00',
        mode: 'offline',
        audience: 'Developers',
        agenda: ['Registration'],
        organizer: 'Second Organizer',
        tags: ['test2'],
      });

      const booking1 = await Booking.create({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const booking2 = await Booking.create({
        eventId: event2._id,
        email: 'user@example.com',
      });

      expect(booking1.email).toBe(booking2.email);
      expect(booking1.eventId).not.toEqual(booking2.eventId);
    });

    it('should allow different emails for same event', async () => {
      const booking1 = await Booking.create({
        eventId: testEventId,
        email: 'user1@example.com',
      });

      const booking2 = await Booking.create({
        eventId: testEventId,
        email: 'user2@example.com',
      });

      expect(booking1.eventId).toEqual(booking2.eventId);
      expect(booking1.email).not.toBe(booking2.email);
    });

    it('should enforce case-insensitive email uniqueness', async () => {
      await Booking.create({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const duplicateBooking = new Booking({
        eventId: testEventId,
        email: 'USER@EXAMPLE.COM',
      });

      await expect(duplicateBooking.save()).rejects.toThrow();
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt timestamp', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const savedBooking = await booking.save();
      expect(savedBooking.createdAt).toBeDefined();
      expect(savedBooking.createdAt).toBeInstanceOf(Date);
    });

    it('should automatically add updatedAt timestamp', async () => {
      const booking = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const savedBooking = await booking.save();
      expect(savedBooking.updatedAt).toBeDefined();
      expect(savedBooking.updatedAt).toBeInstanceOf(Date);
    });

    it('should update updatedAt timestamp on modification', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const originalUpdatedAt = booking.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      // Create another event and update the booking
      const event2 = await Event.create({
        title: 'Updated Event',
        description: 'Updated description',
        overview: 'Updated overview',
        image: 'https://example.com/image2.jpg',
        venue: 'Updated Venue',
        location: 'Updated Location',
        date: '2024-12-26',
        time: '15:00',
        mode: 'hybrid',
        audience: 'Developers',
        agenda: ['Item'],
        organizer: 'Updated Organizer',
        tags: ['updated'],
      });

      booking.eventId = event2._id as mongoose.Types.ObjectId;
      const updatedBooking = await booking.save();

      expect(updatedBooking.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('Model Queries', () => {
    beforeEach(async () => {
      // Create multiple bookings
      await Booking.create([
        { eventId: testEventId, email: 'user1@example.com' },
        { eventId: testEventId, email: 'user2@example.com' },
        { eventId: testEventId, email: 'user3@example.com' },
      ]);
    });

    it('should find all bookings for an event', async () => {
      const bookings = await Booking.find({ eventId: testEventId });
      expect(bookings).toHaveLength(3);
    });

    it('should find booking by email', async () => {
      const booking = await Booking.findOne({ email: 'user1@example.com' });
      expect(booking).toBeDefined();
      expect(booking?.email).toBe('user1@example.com');
    });

    it('should count bookings for an event', async () => {
      const count = await Booking.countDocuments({ eventId: testEventId });
      expect(count).toBe(3);
    });

    it('should populate event details', async () => {
      const booking = await Booking.findOne({ email: 'user1@example.com' }).populate('eventId');
      expect(booking).toBeDefined();
      expect((booking?.eventId as any).title).toBe('Test Event');
    });

    it('should delete a booking', async () => {
      const booking = await Booking.findOne({ email: 'user1@example.com' });
      expect(booking).toBeDefined();

      await Booking.deleteOne({ _id: booking!._id });

      const deleted = await Booking.findOne({ email: 'user1@example.com' });
      expect(deleted).toBeNull();

      const remainingCount = await Booking.countDocuments({ eventId: testEventId });
      expect(remainingCount).toBe(2);
    });

    it('should find bookings by event and email', async () => {
      const booking = await Booking.findOne({
        eventId: testEventId,
        email: 'user2@example.com',
      });

      expect(booking).toBeDefined();
      expect(booking?.email).toBe('user2@example.com');
      expect(booking?.eventId).toEqual(testEventId);
    });

    it('should sort bookings by creation date', async () => {
      const bookings = await Booking.find({ eventId: testEventId }).sort({ createdAt: 1 });
      expect(bookings).toHaveLength(3);
      expect(bookings[0].email).toBe('user1@example.com');
    });
  });

  describe('Event Deletion Handling', () => {
    it('should maintain booking reference even after event lookup', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'user@example.com',
      });

      const event = await Event.findById(testEventId);
      expect(event).toBeDefined();

      expect(booking.eventId).toEqual(testEventId);
    });

    it('should prevent booking when event is deleted before save', async () => {
      // Delete the event
      await Event.deleteOne({ _id: testEventId });

      const booking = new Booking({
        eventId: testEventId,
        email: 'user@example.com',
      });

      await expect(booking.save()).rejects.toThrow(`Event with ID ${testEventId} does not exist`);
    });
  });

  describe('Error Handling in Pre-save Hook', () => {
    it('should handle errors gracefully when event validation fails', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      const booking = new Booking({
        eventId: nonExistentId,
        email: 'user@example.com',
      });

      await expect(booking.save()).rejects.toThrow();
    });

    it('should continue save process when eventId is not modified', async () => {
      const booking = await Booking.create({
        eventId: testEventId,
        email: 'original@example.com',
      });

      // Modify only email
      booking.email = 'updated@example.com';
      const updated = await booking.save();

      expect(updated.email).toBe('updated@example.com');
    });
  });

  describe('Index Performance', () => {
    it('should have index on eventId for fast queries', async () => {
      const indexes = await Booking.collection.getIndexes();
      const hasEventIdIndex = Object.keys(indexes).some(key => key.includes('eventId'));
      expect(hasEventIdIndex).toBe(true);
    });

    it('should have compound unique index on eventId and email', async () => {
      const indexes = await Booking.collection.getIndexes();
      const hasCompoundIndex = Object.keys(indexes).some(key => 
        key.includes('eventId') && key.includes('email')
      );
      expect(hasCompoundIndex).toBe(true);
    });
  });
});