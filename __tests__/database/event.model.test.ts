import mongoose from 'mongoose';
import Event, { IEvent } from '@/database/event.model';
import { connect, closeDatabase, clearDatabase } from '../setup/mongodb-memory-server';

describe('Event Model', () => {
  beforeAll(async () => {
    await connect();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  afterEach(async () => {
    await clearDatabase();
  });

  describe('Schema Validation', () => {
    it('should create a valid event with all required fields', async () => {
      const validEvent = {
        title: 'React Conference 2024',
        description: 'Annual React conference for developers',
        overview: 'Learn about the latest React features',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco, CA',
        date: '2024-12-25',
        time: '14:30',
        mode: 'hybrid',
        audience: 'Developers and Tech Enthusiasts',
        agenda: ['Registration', 'Keynote', 'Workshop'],
        organizer: 'React Community',
        tags: ['react', 'javascript', 'frontend'],
      };

      const event = new Event(validEvent);
      const savedEvent = await event.save();

      expect(savedEvent._id).toBeDefined();
      expect(savedEvent.title).toBe(validEvent.title);
      expect(savedEvent.slug).toBe('react-conference-2024');
      expect(savedEvent.mode).toBe('hybrid');
      expect(savedEvent.createdAt).toBeDefined();
      expect(savedEvent.updatedAt).toBeDefined();
    });

    it('should fail validation when title is missing', async () => {
      const eventWithoutTitle = {
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        location: 'Test Location',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutTitle);

      await expect(event.save()).rejects.toThrow();
    });

    it('should fail validation when description is missing', async () => {
      const eventWithoutDescription = {
        title: 'Test Event',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        location: 'Test Location',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutDescription);

      await expect(event.save()).rejects.toThrow();
    });

    it('should fail validation when overview is missing', async () => {
      const eventWithoutOverview = {
        title: 'Test Event',
        description: 'Test description',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        location: 'Test Location',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutOverview);

      await expect(event.save()).rejects.toThrow();
    });

    it('should fail validation when agenda is empty array', async () => {
      const eventWithEmptyAgenda = {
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
        agenda: [],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithEmptyAgenda);

      await expect(event.save()).rejects.toThrow('Agenda must contain at least one item');
    });

    it('should fail validation when tags is empty array', async () => {
      const eventWithEmptyTags = {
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
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: [],
      };

      const event = new Event(eventWithEmptyTags);

      await expect(event.save()).rejects.toThrow('At least one tag is required');
    });

    it('should trim whitespace from string fields', async () => {
      const eventWithWhitespace = {
        title: '  React Conference 2024  ',
        description: '  Test description  ',
        overview: '  Test overview  ',
        image: 'https://example.com/image.jpg',
        venue: '  Tech Center  ',
        location: '  San Francisco  ',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: '  Developers  ',
        agenda: ['Item 1'],
        organizer: '  React Community  ',
        tags: ['react'],
      };

      const event = new Event(eventWithWhitespace);
      const savedEvent = await event.save();

      expect(savedEvent.title).toBe('React Conference 2024');
      expect(savedEvent.description).toBe('Test description');
      expect(savedEvent.overview).toBe('Test overview');
      expect(savedEvent.venue).toBe('Tech Center');
      expect(savedEvent.location).toBe('San Francisco');
      expect(savedEvent.audience).toBe('Developers');
      expect(savedEvent.organizer).toBe('React Community');
    });

    it('should fail validation when image is missing', async () => {
      const eventWithoutImage = {
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        venue: 'Test Venue',
        location: 'Test Location',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutImage);

      await expect(event.save()).rejects.toThrow();
    });

    it('should fail validation when venue is missing', async () => {
      const eventWithoutVenue = {
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        location: 'Test Location',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutVenue);

      await expect(event.save()).rejects.toThrow();
    });

    it('should fail validation when location is missing', async () => {
      const eventWithoutLocation = {
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutLocation);

      await expect(event.save()).rejects.toThrow();
    });

    it('should fail validation when audience is missing', async () => {
      const eventWithoutAudience = {
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        location: 'Test Location',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutAudience);

      await expect(event.save()).rejects.toThrow();
    });

    it('should fail validation when organizer is missing', async () => {
      const eventWithoutOrganizer = {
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
        agenda: ['Item 1'],
        tags: ['test'],
      };

      const event = new Event(eventWithoutOrganizer);

      await expect(event.save()).rejects.toThrow();
    });
  });

  describe('Mode Field Validation', () => {
    it('should accept "online" as valid mode', async () => {
      const event = new Event({
        title: 'Online Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Virtual',
        location: 'Zoom',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.mode).toBe('online');
    });

    it('should accept "offline" as valid mode', async () => {
      const event = new Event({
        title: 'Offline Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Convention Center',
        location: 'New York',
        date: '2024-12-25',
        time: '14:30',
        mode: 'offline',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.mode).toBe('offline');
    });

    it('should accept "hybrid" as valid mode', async () => {
      const event = new Event({
        title: 'Hybrid Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'hybrid',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.mode).toBe('hybrid');
    });

    it('should reject invalid mode value', async () => {
      const event = new Event({
        title: 'Invalid Mode Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'invalid-mode',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      await expect(event.save()).rejects.toThrow('Mode must be either online, offline, or hybrid');
    });

    it('should fail validation when mode is missing', async () => {
      const eventWithoutMode = {
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        location: 'Test Location',
        date: '2024-12-25',
        time: '14:30',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutMode);

      await expect(event.save()).rejects.toThrow();
    });
  });

  describe('Slug Generation', () => {
    it('should generate slug from title on save', async () => {
      const event = new Event({
        title: 'React Conference 2024',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('react-conference-2024');
    });

    it('should convert title to lowercase in slug', async () => {
      const event = new Event({
        title: 'UPPERCASE EVENT TITLE',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('uppercase-event-title');
    });

    it('should replace spaces with hyphens in slug', async () => {
      const event = new Event({
        title: 'Event With Many Spaces',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('event-with-many-spaces');
    });

    it('should remove special characters from slug', async () => {
      const event = new Event({
        title: 'Event! With@ Special# Characters$',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('event-with-special-characters');
    });

    it('should handle multiple consecutive spaces', async () => {
      const event = new Event({
        title: 'Event    With    Multiple    Spaces',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('event-with-multiple-spaces');
    });

    it('should remove leading and trailing hyphens', async () => {
      const event = new Event({
        title: '---Event Title---',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('event-title');
    });

    it('should update slug when title is modified', async () => {
      const event = new Event({
        title: 'Original Title',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('original-title');

      savedEvent.title = 'Updated Title';
      const updatedEvent = await savedEvent.save();
      expect(updatedEvent.slug).toBe('updated-title');
    });

    it('should not regenerate slug if title unchanged', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      const originalSlug = savedEvent.slug;

      savedEvent.description = 'Updated description';
      const updatedEvent = await savedEvent.save();

      expect(updatedEvent.slug).toBe(originalSlug);
    });

    it('should enforce unique slug constraint', async () => {
      const event1 = new Event({
        title: 'Duplicate Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      await event1.save();

      const event2 = new Event({
        title: 'Duplicate Event',
        description: 'Different description',
        overview: 'Different overview',
        image: 'https://example.com/image2.jpg',
        venue: 'Different Venue',
        location: 'Different Location',
        date: '2024-12-26',
        time: '15:30',
        mode: 'offline',
        audience: 'Different Audience',
        agenda: ['Item 2'],
        organizer: 'Different Organizer',
        tags: ['different'],
      });

      await expect(event2.save()).rejects.toThrow();
    });

    it('should handle unicode characters in slug', async () => {
      const event = new Event({
        title: 'Café & Restaurant Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.slug).toBe('caf-restaurant-event');
    });
  });

  describe('Date Validation and Normalization', () => {
    it('should normalize date to ISO format (YYYY-MM-DD)', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '12/25/2024',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should accept ISO date string', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.date).toBe('2024-12-25');
    });

    it('should reject invalid date format', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: 'invalid-date',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      await expect(event.save()).rejects.toThrow('Invalid date format');
    });

    it('should handle Date objects', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: new Date('2024-12-25').toISOString(),
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.date).toBe('2024-12-25');
    });

    it('should fail validation when date is missing', async () => {
      const eventWithoutDate = {
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        location: 'Test Location',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutDate);

      await expect(event.save()).rejects.toThrow();
    });

    it('should handle leap year dates', async () => {
      const event = new Event({
        title: 'Leap Year Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-02-29',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.date).toBe('2024-02-29');
    });
  });

  describe('Time Validation and Normalization', () => {
    it('should accept valid HH:MM time format', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.time).toBe('14:30');
    });

    it('should normalize time with leading zeros', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '9:5',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.time).toBe('09:05');
    });

    it('should accept time with single digit hour', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '9:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.time).toBe('09:30');
    });

    it('should accept midnight (00:00)', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '00:00',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.time).toBe('00:00');
    });

    it('should accept 23:59', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '23:59',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.time).toBe('23:59');
    });

    it('should reject invalid time with hour > 23', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '24:00',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      await expect(event.save()).rejects.toThrow('Invalid time format');
    });

    it('should reject invalid time with minute > 59', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:60',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      await expect(event.save()).rejects.toThrow('Invalid time format');
    });

    it('should reject time without colon separator', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '1430',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      await expect(event.save()).rejects.toThrow('Invalid time format');
    });

    it('should reject time with invalid format', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: 'invalid',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      await expect(event.save()).rejects.toThrow('Invalid time format');
    });

    it('should fail validation when time is missing', async () => {
      const eventWithoutTime = {
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Test Venue',
        location: 'Test Location',
        date: '2024-12-25',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Test Organizer',
        tags: ['test'],
      };

      const event = new Event(eventWithoutTime);

      await expect(event.save()).rejects.toThrow();
    });
  });

  describe('Timestamps', () => {
    it('should automatically add createdAt timestamp', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.createdAt).toBeDefined();
      expect(savedEvent.createdAt).toBeInstanceOf(Date);
    });

    it('should automatically add updatedAt timestamp', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      expect(savedEvent.updatedAt).toBeDefined();
      expect(savedEvent.updatedAt).toBeInstanceOf(Date);
    });

    it('should update updatedAt timestamp on modification', async () => {
      const event = new Event({
        title: 'Test Event',
        description: 'Test description',
        overview: 'Test overview',
        image: 'https://example.com/image.jpg',
        venue: 'Tech Center',
        location: 'San Francisco',
        date: '2024-12-25',
        time: '14:30',
        mode: 'online',
        audience: 'Developers',
        agenda: ['Item 1'],
        organizer: 'Organizer',
        tags: ['test'],
      });

      const savedEvent = await event.save();
      const originalUpdatedAt = savedEvent.updatedAt;

      // Wait a bit to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      savedEvent.description = 'Updated description';
      const updatedEvent = await savedEvent.save();

      expect(updatedEvent.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('Model Queries', () => {
    beforeEach(async () => {
      // Create test events
      await Event.create([
        {
          title: 'React Conference',
          description: 'React event',
          overview: 'React overview',
          image: 'https://example.com/1.jpg',
          venue: 'Venue 1',
          location: 'Location 1',
          date: '2024-12-25',
          time: '14:30',
          mode: 'online',
          audience: 'Developers',
          agenda: ['Item 1'],
          organizer: 'Org A',
          tags: ['react', 'javascript'],
        },
        {
          title: 'Vue Conference',
          description: 'Vue event',
          overview: 'Vue overview',
          image: 'https://example.com/2.jpg',
          venue: 'Venue 2',
          location: 'Location 2',
          date: '2024-12-26',
          time: '15:00',
          mode: 'offline',
          audience: 'Developers',
          agenda: ['Item 1'],
          organizer: 'Org B',
          tags: ['vue', 'javascript'],
        },
        {
          title: 'Angular Workshop',
          description: 'Angular event',
          overview: 'Angular overview',
          image: 'https://example.com/3.jpg',
          venue: 'Venue 3',
          location: 'Location 3',
          date: '2024-12-27',
          time: '16:00',
          mode: 'hybrid',
          audience: 'Developers',
          agenda: ['Item 1'],
          organizer: 'Org A',
          tags: ['angular', 'typescript'],
        },
      ]);
    });

    it('should find events by mode', async () => {
      const onlineEvents = await Event.find({ mode: 'online' });
      expect(onlineEvents).toHaveLength(1);
      expect(onlineEvents[0].title).toBe('React Conference');
    });

    it('should find events by organizer', async () => {
      const orgAEvents = await Event.find({ organizer: 'Org A' });
      expect(orgAEvents).toHaveLength(2);
    });

    it('should find events by tags', async () => {
      const jsEvents = await Event.find({ tags: 'javascript' });
      expect(jsEvents).toHaveLength(2);
    });

    it('should find events by slug', async () => {
      const event = await Event.findOne({ slug: 'react-conference' });
      expect(event).toBeDefined();
      expect(event?.title).toBe('React Conference');
    });

    it('should sort events by date', async () => {
      const events = await Event.find().sort({ date: 1 });
      expect(events[0].title).toBe('React Conference');
      expect(events[2].title).toBe('Angular Workshop');
    });

    it('should count total events', async () => {
      const count = await Event.countDocuments();
      expect(count).toBe(3);
    });

    it('should update an event', async () => {
      const event = await Event.findOne({ slug: 'react-conference' });
      expect(event).toBeDefined();

      event!.description = 'Updated React event';
      const updated = await event!.save();

      expect(updated.description).toBe('Updated React event');
    });

    it('should delete an event', async () => {
      const event = await Event.findOne({ slug: 'react-conference' });
      expect(event).toBeDefined();

      await Event.deleteOne({ _id: event!._id });

      const deleted = await Event.findOne({ slug: 'react-conference' });
      expect(deleted).toBeNull();
    });
  });
});