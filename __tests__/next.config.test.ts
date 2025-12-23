describe('Next.js Configuration', () => {
  let nextConfig: any;

  beforeEach(() => {
    jest.resetModules();
    nextConfig = require('@/next.config').default;
  });

  describe('React Compiler', () => {
    it('should have react compiler enabled', () => {
      expect(nextConfig).toHaveProperty('reactCompiler', true);
    });
  });

  describe('Experimental Features', () => {
    it('should have experimental features configured', () => {
      expect(nextConfig).toHaveProperty('experimental');
      expect(nextConfig.experimental).toBeDefined();
    });

    it('should enable turbopack file system cache for dev', () => {
      expect(nextConfig.experimental).toHaveProperty('turbopackFileSystemCacheForDev', true);
    });
  });

  describe('PostHog Rewrites', () => {
    it('should have rewrites function defined', () => {
      expect(nextConfig).toHaveProperty('rewrites');
      expect(typeof nextConfig.rewrites).toBe('function');
    });

    it('should configure static assets rewrite', async () => {
      const rewrites = await nextConfig.rewrites();
      
      const staticRewrite = rewrites.find((r: any) => 
        r.source === '/ingest/static/:path*'
      );
      
      expect(staticRewrite).toBeDefined();
      expect(staticRewrite.destination).toBe('https://us-assets.i.posthog.com/static/:path*');
    });

    it('should configure ingest API rewrite', async () => {
      const rewrites = await nextConfig.rewrites();
      
      const ingestRewrite = rewrites.find((r: any) => 
        r.source === '/ingest/:path*'
      );
      
      expect(ingestRewrite).toBeDefined();
      expect(ingestRewrite.destination).toBe('https://us.i.posthog.com/:path*');
    });

    it('should have exactly 2 rewrites configured', async () => {
      const rewrites = await nextConfig.rewrites();
      expect(rewrites).toHaveLength(2);
    });

    it('should prioritize static rewrite over general ingest', async () => {
      const rewrites = await nextConfig.rewrites();
      
      const staticIndex = rewrites.findIndex((r: any) => 
        r.source === '/ingest/static/:path*'
      );
      const ingestIndex = rewrites.findIndex((r: any) => 
        r.source === '/ingest/:path*'
      );
      
      // Static should come before general ingest for proper path matching
      expect(staticIndex).toBeLessThan(ingestIndex);
    });
  });

  describe('Trailing Slash Configuration', () => {
    it('should skip trailing slash redirect', () => {
      expect(nextConfig).toHaveProperty('skipTrailingSlashRedirect', true);
    });
  });

  describe('Configuration Structure', () => {
    it('should be a valid configuration object', () => {
      expect(typeof nextConfig).toBe('object');
      expect(nextConfig).not.toBeNull();
    });

    it('should have all required properties', () => {
      expect(nextConfig).toHaveProperty('reactCompiler');
      expect(nextConfig).toHaveProperty('experimental');
      expect(nextConfig).toHaveProperty('rewrites');
      expect(nextConfig).toHaveProperty('skipTrailingSlashRedirect');
    });
  });

  describe('PostHog Integration', () => {
    it('should route PostHog requests through Next.js proxy', async () => {
      const rewrites = await nextConfig.rewrites();
      
      const posthogRewrites = rewrites.filter((r: any) => 
        r.source.includes('/ingest')
      );
      
      expect(posthogRewrites).toHaveLength(2);
    });

    it('should maintain path parameters in rewrites', async () => {
      const rewrites = await nextConfig.rewrites();
      
      rewrites.forEach((rewrite: any) => {
        if (rewrite.source.includes(':path*')) {
          expect(rewrite.destination).toContain(':path*');
        }
      });
    });
  });
});