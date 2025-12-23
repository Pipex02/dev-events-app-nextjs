import mongoose from 'mongoose';

describe('MongoDB Connection', () => {
  let originalEnv: NodeJS.ProcessEnv;
  let connectDB: () => Promise<typeof mongoose>;

  beforeEach(() => {
    // Save original environment
    originalEnv = { ...process.env };
    
    // Clear mongoose connection and cache
    if (mongoose.connection.readyState !== 0) {
      mongoose.connection.close();
    }
    
    // Clear the module cache to get fresh imports
    jest.resetModules();
    
    // Reset global cache
    (global as any).mongooseCache = { conn: null, promise: null };
  });

  afterEach(() => {
    // Restore original environment
    process.env = originalEnv;
    
    // Clean up connections
    if (mongoose.connection.readyState !== 0) {
      mongoose.connection.close();
    }
  });

  describe('Environment Variable Validation', () => {
    it('should throw error when MONGODB_URI is not defined', () => {
      delete process.env.MONGODB_URI;
      
      expect(() => {
        require('@/lib/mongodb');
      }).toThrow('Please define the MONGODB_URI environment variable inside .env file');
    });

    it('should not throw error when MONGODB_URI is defined', () => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      
      expect(() => {
        require('@/lib/mongodb');
      }).not.toThrow();
    });
  });

  describe('Connection Caching', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
    });

    it('should initialize global cache if not exists', () => {
      delete (global as any).mongooseCache;
      
      require('@/lib/mongodb');
      
      expect((global as any).mongooseCache).toBeDefined();
      expect((global as any).mongooseCache).toHaveProperty('conn');
      expect((global as any).mongooseCache).toHaveProperty('promise');
    });

    it('should use existing global cache if already initialized', () => {
      const existingCache = { conn: null, promise: null };
      (global as any).mongooseCache = existingCache;
      
      require('@/lib/mongodb');
      
      expect((global as any).mongooseCache).toBe(existingCache);
    });

    it('should return cached connection if available', async () => {
      // This test checks the logic but doesn't actually connect to avoid test complexity
      const mockMongoose = { connection: { readyState: 1 } };
      (global as any).mongooseCache = { 
        conn: mockMongoose, 
        promise: Promise.resolve(mockMongoose) 
      };
      
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
      connectDB = require('@/lib/mongodb').default;
      
      // Mock mongoose.connect to prevent actual connection
      jest.spyOn(mongoose, 'connect').mockResolvedValue(mockMongoose as any);
      
      const result = await connectDB();
      
      expect(result).toBe(mockMongoose);
      expect(mongoose.connect).not.toHaveBeenCalled();
    });
  });

  describe('Connection Configuration', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
    });

    it('should use correct connection options', async () => {
      const connectSpy = jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      
      try {
        await connectDB();
      } catch (error) {
        // Expected to fail in test environment
      }
      
      expect(connectSpy).toHaveBeenCalledWith(
        process.env.MONGODB_URI,
        expect.objectContaining({
          bufferCommands: false,
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 5000,
          socketTimeoutMS: 45000,
        })
      );
      
      connectSpy.mockRestore();
    });

    it('should have bufferCommands disabled', async () => {
      const connectSpy = jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      
      try {
        await connectDB();
      } catch (error) {
        // Expected
      }
      
      const callArgs = connectSpy.mock.calls[0];
      expect(callArgs[1]).toHaveProperty('bufferCommands', false);
      
      connectSpy.mockRestore();
    });

    it('should set maxPoolSize to 10', async () => {
      const connectSpy = jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      
      try {
        await connectDB();
      } catch (error) {
        // Expected
      }
      
      const callArgs = connectSpy.mock.calls[0];
      expect(callArgs[1]).toHaveProperty('maxPoolSize', 10);
      
      connectSpy.mockRestore();
    });

    it('should set serverSelectionTimeoutMS to 5000', async () => {
      const connectSpy = jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      
      try {
        await connectDB();
      } catch (error) {
        // Expected
      }
      
      const callArgs = connectSpy.mock.calls[0];
      expect(callArgs[1]).toHaveProperty('serverSelectionTimeoutMS', 5000);
      
      connectSpy.mockRestore();
    });

    it('should set socketTimeoutMS to 45000', async () => {
      const connectSpy = jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      
      try {
        await connectDB();
      } catch (error) {
        // Expected
      }
      
      const callArgs = connectSpy.mock.calls[0];
      expect(callArgs[1]).toHaveProperty('socketTimeoutMS', 45000);
      
      connectSpy.mockRestore();
    });
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
    });

    it('should reset promise cache on connection error', async () => {
      const error = new Error('Connection failed');
      jest.spyOn(mongoose, 'connect').mockRejectedValue(error);
      
      connectDB = require('@/lib/mongodb').default;
      
      await expect(connectDB()).rejects.toThrow('Connection failed');
      
      expect((global as any).mongooseCache.promise).toBeNull();
    });

    it('should throw error when connection fails', async () => {
      const error = new Error('Network error');
      jest.spyOn(mongoose, 'connect').mockRejectedValue(error);
      
      connectDB = require('@/lib/mongodb').default;
      
      await expect(connectDB()).rejects.toThrow('Network error');
    });

    it('should allow retry after failed connection', async () => {
      const error = new Error('First attempt failed');
      const connectSpy = jest.spyOn(mongoose, 'connect')
        .mockRejectedValueOnce(error)
        .mockResolvedValueOnce(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      
      // First call should fail
      await expect(connectDB()).rejects.toThrow('First attempt failed');
      
      // Promise should be reset
      expect((global as any).mongooseCache.promise).toBeNull();
      
      // Second call should succeed
      await connectDB();
      
      expect(connectSpy).toHaveBeenCalledTimes(2);
      
      connectSpy.mockRestore();
    });
  });

  describe('Console Logging', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
    });

    it('should log success message on successful connection', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      await connectDB();
      
      expect(consoleSpy).toHaveBeenCalledWith('✅ MongoDB connected successfully');
      
      consoleSpy.mockRestore();
    });

    it('should log error message on connection failure', async () => {
      const error = new Error('Connection error');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      jest.spyOn(mongoose, 'connect').mockRejectedValue(error);
      
      connectDB = require('@/lib/mongodb').default;
      
      try {
        await connectDB();
      } catch (e) {
        // Expected
      }
      
      expect(consoleErrorSpy).toHaveBeenCalledWith('❌ MongoDB connection error:', error);
      
      consoleErrorSpy.mockRestore();
    });
  });

  describe('Type Safety', () => {
    beforeEach(() => {
      process.env.MONGODB_URI = 'mongodb://localhost:27017/test';
    });

    it('should return mongoose instance type', async () => {
      jest.spyOn(mongoose, 'connect').mockResolvedValue(mongoose as any);
      
      connectDB = require('@/lib/mongodb').default;
      const result = await connectDB();
      
      expect(result).toBeDefined();
      expect(typeof result).toBe('object');
    });
  });
});