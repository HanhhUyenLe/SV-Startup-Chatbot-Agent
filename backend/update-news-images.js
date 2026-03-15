const { News } = require('./src/models');

// Sample image URLs from Unsplash (free stock photos)
const newsImages = {
  'thong-bao': [
    'https://images.unsplash.com/photo-1557426272-fc759fdf7a8d?w=800&h=600&fit=crop', // Notice board
    'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&h=600&fit=crop', // Study
    'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&h=600&fit=crop', // Library
  ],
  'tuyen-sinh': [
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop', // University campus
    'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&h=600&fit=crop', // Graduation
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=600&fit=crop', // Students
  ],
  'su-kien': [
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop', // Event
    'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&h=600&fit=crop', // Conference
    'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&h=600&fit=crop', // Party
  ],
  'hoc-tap': [
    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=600&fit=crop', // Study group
    'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?w=800&h=600&fit=crop', // Library study
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&h=600&fit=crop', // Laptop study
  ],
  'hoc-bong': [
    'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&h=600&fit=crop', // Scholarship
    'https://images.unsplash.com/photo-1529390079861-591de354faf5?w=800&h=600&fit=crop', // Success
    'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=800&h=600&fit=crop', // Trophy
  ]
};

async function updateNewsImages() {
  try {
    console.log('🖼️  Updating news images...\n');

    // Get all news
    const allNews = await News.findAll({
      order: [['created_at', 'DESC']]
    });

    console.log(`Found ${allNews.length} news articles`);

    let updateCount = 0;
    for (const news of allNews) {
      // Skip if already has image
      if (news.image_url) {
        console.log(`✓ [${news.id}] Already has image: ${news.title.substring(0, 50)}...`);
        continue;
      }

      // Get random image from category
      const categoryImages = newsImages[news.category] || newsImages['thong-bao'];
      const randomImage = categoryImages[Math.floor(Math.random() * categoryImages.length)];

      // Update
      await news.update({ image_url: randomImage });
      updateCount++;
      console.log(`✅ [${news.id}] Updated: ${news.title.substring(0, 50)}...`);
      console.log(`   Image: ${randomImage}\n`);
    }

    console.log(`\n✅ Updated ${updateCount} news articles with images!`);
    console.log(`✓ Skipped ${allNews.length - updateCount} articles (already have images)`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error updating news images:', error);
    process.exit(1);
  }
}

// Run
updateNewsImages();
