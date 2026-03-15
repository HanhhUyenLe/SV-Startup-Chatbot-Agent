const News = require('../../src/models/news.model');
const User = require('../../src/models/user.model');

describe('News Model', () => {
  beforeEach(async () => {
    // Clean up data before each test
    try {
      await News.destroy({ where: {}, force: true, truncate: true });
      await User.destroy({ where: {}, force: true, truncate: true });
    } catch (error) {
      // Ignore errors if tables don't exist yet
    }
  });

  describe('generateSlug static method', () => {
    it('should convert title to lowercase slug', () => {
      const slug = News.generateSlug('Hello World Test');
      expect(slug).toBe('hello-world-test');
    });

    it('should remove Vietnamese diacritics', () => {
      const slug = News.generateSlug('Thông báo tuyển sinh năm 2025');
      expect(slug).toBe('thong-bao-tuyen-sinh-nam-2025');
    });

    it('should handle đ character specially', () => {
      const slug = News.generateSlug('Đại học Nguyễn Tất Thành');
      expect(slug).toBe('dai-hoc-nguyen-tat-thanh');
    });

    it('should remove special characters', () => {
      const slug = News.generateSlug('Test @#$% Special &*() Characters!');
      expect(slug).toBe('test-special-characters');
    });

    it('should replace multiple spaces with single dash', () => {
      const slug = News.generateSlug('Test    Multiple    Spaces');
      expect(slug).toBe('test-multiple-spaces');
    });

    it('should replace multiple dashes with single dash', () => {
      const slug = News.generateSlug('Test---Multiple---Dashes');
      expect(slug).toBe('test-multiple-dashes');
    });

    it('should trim leading and trailing spaces', () => {
      const slug = News.generateSlug('   Trimmed Title   ');
      expect(slug).toBe('trimmed-title');
    });

    it('should handle empty string', () => {
      const slug = News.generateSlug('');
      expect(slug).toBe('');
    });

    it('should handle string with only special characters', () => {
      const slug = News.generateSlug('@#$%^&*()');
      expect(slug).toBe('');
    });

    it('should handle mixed Vietnamese and English', () => {
      const slug = News.generateSlug('NTT University Thông báo');
      expect(slug).toBe('ntt-university-thong-bao');
    });
  });

  describe('beforeValidate hook - Auto-generate slug', () => {
    it('should auto-generate slug from title if not provided', async () => {
      const news = await News.create({
        title: `Test Auto Slug Generation ${Date.now()}`,
        content: 'Test content for auto slug',
        category: 'announcement',
        status: 'draft'
      });

      expect(news.slug).toContain('test-auto-slug-generation');
    });

    it('should not override manually provided slug', async () => {
      const customSlug = `custom-manual-slug-${Date.now()}`;
      const news = await News.create({
        title: 'Test Manual Slug',
        slug: customSlug,
        content: 'Test content for manual slug',
        category: 'announcement',
        status: 'draft'
      });

      expect(news.slug).toBe(customSlug);
    });

    it('should handle Vietnamese title in auto-generated slug', async () => {
      const news = await News.create({
        title: `Thông báo tuyển sinh đại học ${Date.now()}`,
        content: 'Nội dung thông báo',
        category: 'admission',
        status: 'draft'
      });

      expect(news.slug).toContain('thong-bao-tuyen-sinh-dai-hoc');
    });

    it('should not generate slug if title is missing', async () => {
      // This should fail validation, but test the hook behavior
      try {
        await News.create({
          content: 'Content without title',
          category: 'announcement',
          status: 'draft'
        });
      } catch (error) {
        // Expected validation error
        expect(error.name).toBe('SequelizeValidationError');
      }
    });
  });

  describe('beforeCreate hook - Set published_at', () => {
    it('should set published_at when status is published on create', async () => {
      const beforeCreate = new Date();
      
      const news = await News.create({
        title: `Published News ${Date.now()}`,
        content: 'Published content',
        category: 'announcement',
        status: 'published'
      });

      const afterCreate = new Date();

      expect(news.published_at).not.toBeNull();
      expect(news.published_at.getTime()).toBeGreaterThanOrEqual(beforeCreate.getTime());
      expect(news.published_at.getTime()).toBeLessThanOrEqual(afterCreate.getTime());
    });

    it('should not set published_at when status is draft', async () => {
      const news = await News.create({
        title: `Draft News ${Date.now()}`,
        content: 'Draft content',
        category: 'announcement',
        status: 'draft'
      });

      expect(news.published_at).toBeNull();
    });

    it('should not set published_at when status is archived', async () => {
      const news = await News.create({
        title: `Archived News ${Date.now()}`,
        content: 'Archived content',
        category: 'announcement',
        status: 'archived'
      });

      expect(news.published_at).toBeNull();
    });

    it('should not override manually provided published_at', async () => {
      const customDate = new Date('2025-01-01T00:00:00Z');
      
      const news = await News.create({
        title: `Published News with Custom Date ${Date.now()}`,
        content: 'Published content',
        category: 'announcement',
        status: 'published',
        published_at: customDate
      });

      expect(news.published_at.toISOString()).toBe(customDate.toISOString());
    });
  });

  describe('beforeUpdate hook - Update published_at on status change', () => {
    it('should set published_at when status changes to published', async () => {
      // Create draft news
      const news = await News.create({
        title: `Draft News to Publish ${Date.now()}`,
        content: 'Draft content',
        category: 'announcement',
        status: 'draft'
      });

      expect(news.published_at).toBeNull();

      // Update to published
      const beforeUpdate = new Date();
      await news.update({ status: 'published' });
      const afterUpdate = new Date();

      expect(news.published_at).not.toBeNull();
      expect(news.published_at.getTime()).toBeGreaterThanOrEqual(beforeUpdate.getTime());
      expect(news.published_at.getTime()).toBeLessThanOrEqual(afterUpdate.getTime());
    });

    it('should not update published_at if status does not change', async () => {
      const customDate = new Date('2025-01-01T00:00:00Z');
      
      // Create published news
      const news = await News.create({
        title: `Published News ${Date.now()}`,
        content: 'Published content',
        category: 'announcement',
        status: 'published',
        published_at: customDate
      });

      // Update other fields but not status
      await news.update({ 
        title: `Updated Published News ${Date.now()}`,
        content: 'Updated content'
      });

      expect(news.published_at.toISOString()).toBe(customDate.toISOString());
    });

    it('should not change published_at when status changes from published to archived', async () => {
      const customDate = new Date('2025-01-01T00:00:00Z');
      
      // Create published news
      const news = await News.create({
        title: `Published News to Archive ${Date.now()}`,
        content: 'Published content',
        category: 'announcement',
        status: 'published',
        published_at: customDate
      });

      // Change to archived
      await news.update({ status: 'archived' });

      // published_at should remain unchanged
      expect(news.published_at.toISOString()).toBe(customDate.toISOString());
    });

    it('should not override manually provided published_at on status change', async () => {
      // Create draft news
      const news = await News.create({
        title: `Draft News ${Date.now()}`,
        content: 'Draft content',
        category: 'announcement',
        status: 'draft'
      });

      const customDate = new Date('2025-01-01T00:00:00Z');

      // Update to published with custom published_at
      await news.update({ 
        status: 'published',
        published_at: customDate
      });

      expect(news.published_at.toISOString()).toBe(customDate.toISOString());
    });

    it('should handle status change from draft to archived', async () => {
      // Create draft news
      const news = await News.create({
        title: `Draft News to Archive ${Date.now()}`,
        content: 'Draft content',
        category: 'announcement',
        status: 'draft'
      });

      expect(news.published_at).toBeNull();

      // Change to archived (not published)
      await news.update({ status: 'archived' });

      // published_at should remain null
      expect(news.published_at).toBeNull();
    });
  });

  describe('Model validations', () => {
    it('should require title', async () => {
      try {
        await News.create({
          content: 'Content without title',
          category: 'announcement',
          status: 'draft'
        });
        fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).toBe('SequelizeValidationError');
        expect(error.errors[0].message).toContain('Title is required');
      }
    });

    it('should require content', async () => {
      try {
        await News.create({
          title: 'Title without content',
          category: 'announcement',
          status: 'draft'
        });
        fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).toBe('SequelizeValidationError');
        expect(error.errors[0].message).toContain('Content is required');
      }
    });

    it('should validate category enum', async () => {
      try {
        await News.create({
          title: 'Test News',
          content: 'Test content',
          category: 'invalid_category',
          status: 'draft'
        });
        fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).toBe('SequelizeValidationError');
      }
    });

    it('should validate status enum', async () => {
      try {
        await News.create({
          title: 'Test News',
          content: 'Test content',
          category: 'announcement',
          status: 'invalid_status'
        });
        fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).toBe('SequelizeValidationError');
      }
    });

    it('should accept valid category values', async () => {
      const categories = ['announcement', 'event', 'academic', 'admission', 'other'];
      
      for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        const news = await News.create({
          title: `Test ${category} ${Date.now()}-${i}`,
          content: 'Test content',
          category: category,
          status: 'draft'
        });
        
        expect(news.category).toBe(category);
      }
    });

    it('should accept valid status values', async () => {
      const statuses = ['draft', 'published', 'archived'];
      
      for (let i = 0; i < statuses.length; i++) {
        const status = statuses[i];
        const news = await News.create({
          title: `Test ${status} ${Date.now()}-${i}`,
          content: 'Test content',
          category: 'announcement',
          status: status
        });
        
        expect(news.status).toBe(status);
      }
    });
  });

  describe('Associations', () => {
    it('should associate with User model as author', async () => {
      // Create a user
      const user = await User.create({
        email: `author${Date.now()}@ntt.edu.vn`,
        password: 'hashedpassword123',
        full_name: 'Test Author',
        role: 'admin'
      });

      // Create news with author
      const news = await News.create({
        title: `News with Author ${Date.now()}`,
        content: 'Content by author',
        category: 'announcement',
        status: 'published',
        author_id: user.id
      });

      // Fetch with association
      const newsWithAuthor = await News.findByPk(news.id, {
        include: [{
          model: User,
          as: 'author'
        }]
      });

      expect(newsWithAuthor.author).toBeDefined();
      expect(newsWithAuthor.author.id).toBe(user.id);
      expect(newsWithAuthor.author.email).toContain('author');
    });

    it('should allow null author_id', async () => {
      const news = await News.create({
        title: `News without Author ${Date.now()}`,
        content: 'Content without author',
        category: 'announcement',
        status: 'draft',
        author_id: null
      });

      expect(news.author_id).toBeNull();
    });
  });

  describe('Default values', () => {
    it('should default category to announcement', async () => {
      const news = await News.create({
        title: `Test Default Category ${Date.now()}`,
        content: 'Test content'
      });

      expect(news.category).toBe('announcement');
    });

    it('should default status to draft', async () => {
      const news = await News.create({
        title: `Test Default Status ${Date.now()}`,
        content: 'Test content',
        category: 'announcement'
      });

      expect(news.status).toBe('draft');
    });

    it('should default views to 0', async () => {
      const news = await News.create({
        title: `Test Default Views ${Date.now()}`,
        content: 'Test content',
        category: 'announcement',
        status: 'draft'
      });

      expect(news.views).toBe(0);
    });

    it('should set created_at and updated_at timestamps', async () => {
      const news = await News.create({
        title: `Test Timestamps ${Date.now()}`,
        content: 'Test content',
        category: 'announcement',
        status: 'draft'
      });

      expect(news.created_at).toBeInstanceOf(Date);
      expect(news.updated_at).toBeInstanceOf(Date);
    });
  });
});
