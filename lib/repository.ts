import { articles, type Article } from '@/lib/content';
import { editorialAssetForArticle } from '@/lib/imagery';
import { getSupabase, unwrap } from '@/lib/supabase-server';
import { decodeHtmlEntities } from '@/lib/text';

type ArticleRow = {
  id: string;
  slug: string;
  section: string;
  title: string;
  dek: string;
  body_json: string[] | string;
  key_points_json: string[] | string;
  author: string;
  image_url: string | null;
  image_alt: string | null;
  image_credit: string | null;
  sources_json: Article['sources'] | string;
  status: 'draft' | 'review' | 'published' | 'archived';
  featured: boolean;
  confidence: number;
  published_at: string | null;
  updated_at: string;
  created_at: string;
};

export const publicationSources = [
  {
    id: 'govca',
    name: 'Office of the Governor of California',
    feed_url: 'https://www.gov.ca.gov/feed/',
    homepage_url: 'https://www.gov.ca.gov/newsroom/',
    section: 'California',
    trust_tier: 1,
    active: true,
  },
  {
    id: 'caloes',
    name: 'California Governor’s Office of Emergency Services',
    feed_url: 'https://www.news.caloes.ca.gov/feed/',
    homepage_url: 'https://www.news.caloes.ca.gov/',
    section: 'California',
    trust_tier: 1,
    active: true,
  },
  {
    id: 'whitehouse',
    name: 'The White House',
    feed_url: 'https://www.whitehouse.gov/news/feed/',
    homepage_url: 'https://www.whitehouse.gov/news/',
    section: 'Nation',
    trust_tier: 1,
    active: true,
  },
  {
    id: 'federalreserve',
    name: 'Federal Reserve Board',
    feed_url: 'https://www.federalreserve.gov/feeds/press_all.xml',
    homepage_url: 'https://www.federalreserve.gov/newsevents.htm',
    section: 'Business',
    trust_tier: 1,
    active: true,
  },
  {
    id: 'nasa',
    name: 'NASA',
    feed_url: 'https://www.nasa.gov/news-release/feed/',
    homepage_url: 'https://www.nasa.gov/news-release/',
    section: 'Technology',
    trust_tier: 1,
    active: true,
  },
  {
    id: 'noaa',
    name: 'National Oceanic and Atmospheric Administration',
    feed_url: 'https://www.noaa.gov/rss.xml',
    homepage_url: 'https://www.noaa.gov/news',
    section: 'Climate',
    trust_tier: 1,
    active: true,
  },
  {
    id: 'unnews',
    name: 'United Nations News',
    feed_url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml',
    homepage_url: 'https://news.un.org/',
    section: 'World',
    trust_tier: 1,
    active: false,
  },
] as const;

function parseArray<T>(value: T[] | string): T[] {
  return Array.isArray(value) ? value : JSON.parse(value);
}

function toRow(article: Article) {
  return {
    id: article.id,
    slug: article.slug,
    section: article.section,
    title: article.title,
    dek: article.dek,
    body_json: article.body,
    key_points_json: article.keyPoints,
    author: article.author,
    image_url: article.imageUrl,
    image_alt: article.imageAlt,
    image_credit: article.imageCredit,
    sources_json: article.sources,
    status: article.status,
    featured: article.featured,
    confidence: 100,
    published_at: article.publishedAt,
    updated_at: article.updatedAt,
    created_at: article.publishedAt,
  };
}

export function fromArticleRow(row: ArticleRow): Article {
  const approvedAsset = editorialAssetForArticle({
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    imageCredit: row.image_credit,
  });
  const body = parseArray<string>(row.body_json);
  return {
    id: row.id,
    slug: row.slug,
    section: row.section,
    title: row.title,
    dek: row.dek,
    body,
    keyPoints: parseArray<string>(row.key_points_json),
    author: row.author,
    imageUrl: approvedAsset.url,
    imageAlt: approvedAsset.alt,
    imageCredit: approvedAsset.credit,
    sources: parseArray<Article['sources'][number]>(row.sources_json),
    status: row.status === 'archived' ? 'draft' : row.status,
    featured: row.featured,
    publishedAt: row.published_at || row.created_at,
    updatedAt: row.updated_at,
    readingMinutes: Math.max(
      2,
      Math.ceil(body.join(' ').split(/\s+/).length / 220),
    ),
  };
}

let seeding: Promise<void> | null = null;

/**
 * Seeds the bundled stories and sources once per server, not once per read.
 * Every page used to send both writes to the database before it could ask for
 * a story. A failed attempt is forgotten so the next reader tries again.
 */
export function seedDatabase(): Promise<void> {
  seeding ??= seedOnce().catch((error) => {
    seeding = null;
    throw error;
  });
  return seeding;
}

async function seedOnce() {
  const db = getSupabase();
  unwrap(
    await db
      .from('gcj_articles')
      .upsert(articles.map(toRow), {
        onConflict: 'id',
        ignoreDuplicates: true,
      }),
    'Unable to seed Journal articles',
  );
  // A source is seeded only if it is missing. Once its row exists the
  // database is what counts: this runs on every server start,
  // and overwriting the row switched NOAA back on minutes after it was
  // switched off.
  unwrap(
    await db.from('gcj_sources').upsert(publicationSources, {
      onConflict: 'id',
      ignoreDuplicates: true,
    }),
    'Unable to seed Journal sources',
  );
}

export type DevelopingSignal = {
  id: string;
  title: string;
  url: string;
  sourceName: string;
  sourceHomepage: string;
  section: string;
  publishedAt: string | null;
  discoveredAt: string;
};

/**
 * These readers fall back to bundled content so a database outage never blanks
 * the paper. Left silent, that same fallback also hides a real outage behind a
 * page that looks merely quiet, so every fallback is logged before it is taken.
 */
function reportFallback(source: string, error: unknown) {
  console.error(
    `[gcj] ${source} fell back to bundled content:`,
    error instanceof Error ? error.message : error,
  );
}

const SIGNAL_WINDOW_DAYS = 3;
const SIGNALS_PER_SOURCE = 2;

/**
 * What official sources have put out in the last few days, newest first.
 *
 * It used to sort by score alone, so an item from last week stayed under
 * "Developing now" until something outscored it. Items the newsroom turned
 * down are left out, and one busy source cannot fill the list.
 */
export async function listDevelopingSignals(
  limit = 5,
): Promise<DevelopingSignal[]> {
  try {
    await seedDatabase();
    const rows = unwrap(
      await getSupabase()
        .from('gcj_story_candidates')
        .select(
          'id,title,external_url,published_at,discovered_at,gcj_sources!inner(name,homepage_url,section)',
        )
        .neq('status', 'rejected')
        .gte(
          'published_at',
          new Date(Date.now() - SIGNAL_WINDOW_DAYS * 86_400_000).toISOString(),
        )
        .lte('published_at', new Date().toISOString())
        .order('published_at', { ascending: false })
        .limit(60),
      'Unable to load developing signals',
    ) as unknown as Array<{
      id: string;
      title: string;
      external_url: string;
      published_at: string | null;
      discovered_at: string;
      gcj_sources: { name: string; homepage_url: string; section: string };
    }>;
    const perSource = new Map<string, number>();
    const picked = rows.filter((row) => {
      const used = perSource.get(row.gcj_sources.name) || 0;
      perSource.set(row.gcj_sources.name, used + 1);
      return used < SIGNALS_PER_SOURCE;
    });
    return picked.slice(0, Math.max(1, Math.min(limit, 10))).map((row) => ({
      id: row.id,
      title: decodeHtmlEntities(row.title),
      url: row.external_url,
      sourceName: row.gcj_sources.name,
      sourceHomepage: row.gcj_sources.homepage_url,
      section: row.gcj_sources.section,
      publishedAt: row.published_at,
      discoveredAt: row.discovered_at,
    }));
  } catch (error) {
    reportFallback('listDevelopingSignals', error);
    return [];
  }
}

export async function listPublished(limit = 50): Promise<Article[]> {
  try {
    await seedDatabase();
    const rows = unwrap(
      await getSupabase()
        .from('gcj_articles')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(limit),
      'Unable to load published stories',
    ) as ArticleRow[];
    return rows.length ? rows.map(fromArticleRow) : articles;
  } catch (error) {
    reportFallback('listPublished', error);
    return articles;
  }
}

export type StoryPage = { stories: Article[]; total: number };

/**
 * One page of a desk's whole archive. Filtering the newest 50 stories instead
 * told readers that Nation and World were "opening soon" when both had
 * published stories that were simply older than that.
 */
export async function listPublishedInSection(
  section: string,
  { limit = 24, offset = 0 } = {},
): Promise<StoryPage> {
  if (!/^[a-z0-9 -]+$/i.test(section)) return { stories: [], total: 0 };
  try {
    await seedDatabase();
    const result = await getSupabase()
      .from('gcj_articles')
      .select('*', { count: 'exact' })
      .eq('status', 'published')
      .ilike('section', section)
      .order('published_at', { ascending: false })
      .range(offset, offset + limit - 1);
    // A page past the end is an empty page, not an outage.
    if (result.error?.code === 'PGRST103') return { stories: [], total: 0 };
    const rows = unwrap(result, 'Unable to load the desk') as ArticleRow[];
    return { stories: rows.map(fromArticleRow), total: result.count ?? 0 };
  } catch (error) {
    reportFallback('listPublishedInSection', error);
    const own = articles.filter(
      (item) => item.section.toLowerCase() === section.toLowerCase(),
    );
    return { stories: own.slice(offset, offset + limit), total: own.length };
  }
}

/** Searches every published story, best match first. */
export async function searchPublished(
  query: string,
  { limit = 24, offset = 0 } = {},
): Promise<StoryPage> {
  try {
    const rows = unwrap(
      await getSupabase().rpc('gcj_search_articles', {
        search_text: query,
        page_size: limit,
        page_offset: offset,
      }),
      'Unable to search stories',
    ) as Array<{ article: ArticleRow; total: number }>;
    return {
      stories: rows.map((row) => fromArticleRow(row.article)),
      total: Number(rows[0]?.total ?? 0),
    };
  } catch (error) {
    reportFallback('searchPublished', error);
    const needle = query.toLowerCase();
    const found = articles.filter((item) =>
      [item.title, item.dek, item.section, ...item.body]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    );
    return { stories: found.slice(offset, offset + limit), total: found.length };
  }
}

// The database returns at most 1,000 rows to one request, so anything that
// needs the whole archive has to ask for it in pages.
const ARCHIVE_PAGE = 500;

async function readArchive<T>(columns: string, since?: string): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += ARCHIVE_PAGE) {
    let request = getSupabase()
      .from('gcj_articles')
      .select(columns)
      .eq('status', 'published');
    if (since) request = request.gte('published_at', since);
    const page = unwrap(
      await request
        .order('published_at', { ascending: false })
        .order('id')
        .range(from, from + ARCHIVE_PAGE - 1),
      'Unable to load the archive',
    ) as unknown as T[];
    rows.push(...page);
    if (page.length < ARCHIVE_PAGE) return rows;
  }
}

export type StoryIndexEntry = Pick<
  Article,
  'slug' | 'section' | 'updatedAt' | 'publishedAt' | 'featured'
>;

/** Every published story's address and dates, without its text. */
export async function listPublishedIndex(): Promise<StoryIndexEntry[]> {
  try {
    await seedDatabase();
    const rows = await readArchive<
      Pick<
        ArticleRow,
        | 'slug'
        | 'section'
        | 'updated_at'
        | 'published_at'
        | 'created_at'
        | 'featured'
      >
    >('slug,section,updated_at,published_at,created_at,featured');
    return rows.map((row) => ({
      slug: row.slug,
      section: row.section,
      updatedAt: row.updated_at,
      publishedAt: row.published_at || row.created_at,
      featured: row.featured,
    }));
  } catch (error) {
    reportFallback('listPublishedIndex', error);
    return articles;
  }
}

/** Every published story in full, or only those since a moment. */
export async function listPublishedArchive(since?: Date): Promise<Article[]> {
  try {
    await seedDatabase();
    const rows = await readArchive<ArticleRow>('*', since?.toISOString());
    return rows.map(fromArticleRow);
  } catch (error) {
    reportFallback('listPublishedArchive', error);
    return articles;
  }
}

export async function findPublishedBySlug(
  slug: string,
): Promise<Article | undefined> {
  try {
    await seedDatabase();
    const row = unwrap(
      await getSupabase()
        .from('gcj_articles')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle(),
      'Unable to load story',
    ) as ArticleRow | null;
    return row ? fromArticleRow(row) : undefined;
  } catch (error) {
    reportFallback('findPublishedBySlug', error);
    return articles.find((article) => article.slug === slug);
  }
}

/**
 * Resolves the slug in an old or hand-built link to the published story it
 * means: the exact slug first, then the newest published slug that starts
 * with it, so a link missing its hash suffix still lands on the story.
 */
export async function resolvePublishedSlug(
  slug: string,
): Promise<string | undefined> {
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined;
  const exact = await findPublishedBySlug(slug);
  if (exact) return exact.slug;
  if (slug.length < 12) return undefined;
  try {
    const rows = unwrap(
      await getSupabase()
        .from('gcj_articles')
        .select('slug')
        .like('slug', `${slug}%`)
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(1),
      'Unable to resolve story slug',
    ) as Array<{ slug: string }>;
    return rows[0]?.slug;
  } catch (error) {
    reportFallback('resolvePublishedSlug', error);
    return articles.find((article) => article.slug.startsWith(slug))?.slug;
  }
}

export type Correction = {
  id: string;
  note: string;
  correctedAt: string;
  article: { slug: string; title: string };
};

type CorrectionRow = {
  id: string;
  note: string;
  corrected_at: string;
  gcj_articles: { slug: string; title: string; status: string } | null;
};

/**
 * Corrections on published stories, newest first; all of them, or one
 * story's. The standards page promises that a material correction is attached
 * to the article with its date and substance, so a failure to load them is
 * reported rather than hidden, but it does not take the story down with it.
 */
export async function listCorrections(
  articleId?: string,
): Promise<Correction[]> {
  try {
    let query = getSupabase()
      .from('gcj_corrections')
      .select('id,note,corrected_at,gcj_articles!inner(slug,title,status)')
      .eq('gcj_articles.status', 'published')
      .order('corrected_at', { ascending: false });
    if (articleId) query = query.eq('article_id', articleId);
    const rows = unwrap(
      await query,
      'Unable to load corrections',
    ) as unknown as CorrectionRow[];
    return rows.flatMap((row) =>
      row.gcj_articles
        ? [
            {
              id: row.id,
              note: row.note,
              correctedAt: row.corrected_at,
              article: {
                slug: row.gcj_articles.slug,
                title: row.gcj_articles.title,
              },
            },
          ]
        : [],
    );
  } catch (error) {
    console.error('[gcj] listCorrections failed:', error);
    return [];
  }
}

export type { ArticleRow };
