import * as DatabaseExports from '@/database';

describe('Database Index Barrel Export', () => {
  describe('Model Exports', () => {
    it('should export Event model', () => {
      expect(DatabaseExports.Event).toBeDefined();
      expect(typeof DatabaseExports.Event).toBe('function');
    });

    it('should export Booking model', () => {
      expect(DatabaseExports.Booking).toBeDefined();
      expect(typeof DatabaseExports.Booking).toBe('function');
    });

    it('should have Event model with correct name', () => {
      expect(DatabaseExports.Event.modelName).toBe('Event');
    });

    it('should have Booking model with correct name', () => {
      expect(DatabaseExports.Booking.modelName).toBe('Booking');
    });
  });

  describe('Type Exports', () => {
    it('should export IEvent type', () => {
      // Type checking at compile time - runtime check for type export
      const typeCheck: DatabaseExports.IEvent = {} as any;
      expect(typeCheck).toBeDefined();
    });

    it('should export IBooking type', () => {
      // Type checking at compile time - runtime check for type export
      const typeCheck: DatabaseExports.IBooking = {} as any;
      expect(typeCheck).toBeDefined();
    });
  });

  describe('Import Patterns', () => {
    it('should allow destructured imports', () => {
      const { Event, Booking } = DatabaseExports;
      expect(Event).toBeDefined();
      expect(Booking).toBeDefined();
    });

    it('should allow namespace import', () => {
      expect(DatabaseExports).toBeDefined();
      expect(Object.keys(DatabaseExports)).toContain('Event');
      expect(Object.keys(DatabaseExports)).toContain('Booking');
    });

    it('should export exactly 2 models', () => {
      const modelExports = Object.keys(DatabaseExports).filter(key => 
        typeof DatabaseExports[key as keyof typeof DatabaseExports] === 'function'
      );
      expect(modelExports).toHaveLength(2);
    });
  });

  describe('Model Schemas', () => {
    it('should have Event schema with expected fields', () => {
      const schema = DatabaseExports.Event.schema;
      expect(schema.paths).toHaveProperty('title');
      expect(schema.paths).toHaveProperty('slug');
      expect(schema.paths).toHaveProperty('description');
      expect(schema.paths).toHaveProperty('overview');
      expect(schema.paths).toHaveProperty('image');
      expect(schema.paths).toHaveProperty('venue');
      expect(schema.paths).toHaveProperty('location');
      expect(schema.paths).toHaveProperty('date');
      expect(schema.paths).toHaveProperty('time');
      expect(schema.paths).toHaveProperty('mode');
      expect(schema.paths).toHaveProperty('audience');
      expect(schema.paths).toHaveProperty('agenda');
      expect(schema.paths).toHaveProperty('organizer');
      expect(schema.paths).toHaveProperty('tags');
    });

    it('should have Booking schema with expected fields', () => {
      const schema = DatabaseExports.Booking.schema;
      expect(schema.paths).toHaveProperty('eventId');
      expect(schema.paths).toHaveProperty('email');
    });

    it('should have timestamps enabled on Event model', () => {
      const schema = DatabaseExports.Event.schema;
      expect(schema.paths).toHaveProperty('createdAt');
      expect(schema.paths).toHaveProperty('updatedAt');
    });

    it('should have timestamps enabled on Booking model', () => {
      const schema = DatabaseExports.Booking.schema;
      expect(schema.paths).toHaveProperty('createdAt');
      expect(schema.paths).toHaveProperty('updatedAt');
    });
  });
});