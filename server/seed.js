import crypto from 'node:crypto';
import { getDb, withTransaction } from './db.js';

const DEMO_SEED_KEY = 'initial_demo_reviews_v1';

const INITIAL_DEMO_REVIEWS = [
  {
    customer_name: 'Sophie van Dijk',
    customer_city: 'Amsterdam',
    review_text: 'Klaproos Interieur heeft onze woning getransformeerd tot een warme, serene plek. De aandacht voor tactiele materialen, maatwerk en lichtinval is werkelijk uitzonderlijk.',
    rating: 5,
    language: 'nl',
    status: 'APPROVED',
    is_featured: 1,
    is_demo: 1,
    is_verified: 0,
    daysAgo: 42
  },
  {
    customer_name: 'Jeroen Peters',
    customer_city: 'Utrecht',
    review_text: 'Professioneel, creatief en zeer betrokken vanaf het eerste schetsontwerp tot aan de laatste styling. Het maatwerk in onze woonkamer voelt volledig eigen.',
    rating: 5,
    language: 'nl',
    status: 'APPROVED',
    is_featured: 1,
    is_demo: 1,
    is_verified: 0,
    daysAgo: 31
  },
  {
    customer_name: 'Claire Bennett',
    customer_city: 'The Hague',
    review_text: 'A calm, architectural transformation from start to finish. Every material sample and lighting detail was carefully curated around how our family actually lives.',
    rating: 5,
    language: 'en',
    status: 'APPROVED',
    is_featured: 0,
    is_demo: 1,
    is_verified: 0,
    daysAgo: 24
  },
  {
    customer_name: 'سارا محمدی',
    customer_city: 'آمستردام',
    review_text: 'همکاری با استودیو کلاپروس یکی از بهترین تجربه‌های بازسازی خانه ما بود. ترکیب متریال‌های طبیعی، نورپردازی ملایم و چیدمان دقیق فضا حس آرامش فوق‌العاده‌ای ایجاد کرده است.',
    rating: 5,
    language: 'fa',
    status: 'APPROVED',
    is_featured: 1,
    is_demo: 1,
    is_verified: 0,
    daysAgo: 18
  },
  {
    customer_name: 'Thomas Vermeer',
    customer_city: 'Rotterdam',
    review_text: 'Zeer tevreden over het kleur- en verlichtingsadvies voor onze benedenverdieping. De levertijd van één maatwerkkast duurde iets langer dan gepland, maar het eindresultaat is prachtig.',
    rating: 4,
    language: 'nl',
    status: 'APPROVED',
    is_featured: 0,
    is_demo: 1,
    is_verified: 0,
    daysAgo: 11
  },
  {
    customer_name: 'David Miller',
    customer_city: 'Haarlem',
    review_text: 'Thoughtful layout concepts and refined material choices for our study. Communication during the middle phase could be a bit faster, though the final design feels balanced and timeless.',
    rating: 3,
    language: 'en',
    status: 'APPROVED',
    is_featured: 0,
    is_demo: 1,
    is_verified: 0,
    daysAgo: 5
  }
];

export function seedInitialDemoReviews(force = false) {
  const db = getDb();

  const existingSeed = db.prepare('SELECT 1 FROM seed_meta WHERE seed_key = ?').get(DEMO_SEED_KEY);
  if (existingSeed && !force) {
    return { seeded: false, count: 0 };
  }

  return withTransaction(db, () => {
    const checkAgain = db.prepare('SELECT 1 FROM seed_meta WHERE seed_key = ?').get(DEMO_SEED_KEY);
    if (checkAgain && !force) {
      return { seeded: false, count: 0 };
    }

    const totalExisting = db.prepare('SELECT COUNT(*) AS cnt FROM reviews').get();
    if (!force && totalExisting && totalExisting.cnt > 0) {
      db.prepare('INSERT OR IGNORE INTO seed_meta (seed_key, seeded_at) VALUES (?, ?)').run(
        DEMO_SEED_KEY,
        new Date().toISOString()
      );
      return { seeded: false, count: 0 };
    }

    const insertStmt = db.prepare(`
      INSERT INTO reviews (
        id, customer_name, customer_city, review_text, rating, language,
        status, is_featured, is_demo, is_verified,
        created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const now = Date.now();
    let inserted = 0;

    for (const item of INITIAL_DEMO_REVIEWS) {
      const ts = new Date(now - item.daysAgo * 86400 * 1000).toISOString();
      insertStmt.run(
        crypto.randomUUID(),
        item.customer_name,
        item.customer_city,
        item.review_text,
        item.rating,
        item.language,
        item.status,
        item.is_featured,
        item.is_demo,
        item.is_verified,
        ts,
        ts,
        item.status === 'APPROVED' ? ts : null
      );
      inserted += 1;
    }

    db.prepare('INSERT OR REPLACE INTO seed_meta (seed_key, seeded_at) VALUES (?, ?)').run(
      DEMO_SEED_KEY,
      new Date().toISOString()
    );

    return { seeded: true, count: inserted };
  });
}

// Allow running directly via `node server/seed.js`
if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  const res = seedInitialDemoReviews(process.argv.includes('--force'));
  console.log('[SEED]', res.seeded ? `Installed ${res.count} initial demo reviews.` : 'Initial demo seed already applied; skipped.');
}
