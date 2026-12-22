import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site-header';
import { StoryDeck } from '@/components/story-deck';
import { SiteFooter } from '@/components/site-footer';
import { ArticleTime } from '@/components/article-time';
import { Pager, StoryList, pageNumber } from '@/components/story-list';
import { sections } from '@/lib/content';
import { listPublished, listPublishedInSection } from '@/lib/repository';
import { editorialAssetLabel, editorialAssetForArticle } from '@/lib/imagery';

type SectionProps = {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

/** The deck at the top deals the newest; everything after it is listed. */
const DECK_SIZE = 8;
const PAGE_SIZE = 24;

/**
 * A desk exists if it is on the masthead, or if a published story is filed
 * under it.
 *
 * The list alone was not enough. An article in the database carrying a section
 * that is not in `sections` renders its own section name on the page, links to
 * /section/<that name>, and lands the reader on a 404. That is an orphan
 * created by a single row, and it stays invisible until someone clicks it.
 * Following the data instead means a live story can never link into nothing.
 */
function sectionExists(slug: string, ownStories: number) {
  const wanted = slug.toLowerCase();
  return (
    ownStories > 0 || sections.some((item) => item.toLowerCase() === wanted)
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: SectionProps): Promise<Metadata> {
  const { section } = await params;
  const title = section.charAt(0).toUpperCase() + section.slice(1);
  const page = pageNumber((await searchParams).page);
  const { total } = await listPublishedInSection(section, { limit: 1 });
  const hasOwnStories = total > 0;
  if (!sectionExists(section, total)) {
    return { title: 'Section not found', robots: { index: false } };
  }
  return {
    title: page > 1 ? `${title}, page ${page}` : title,
    description: `Latest ${title} reporting and analysis from The Golden Coast Journal.`,
    alternates: {
      canonical: `/section/${section.toLowerCase()}${page > 1 ? `?page=${page}` : ''}`,
    },
    // An empty desk shows four stories borrowed from other desks. Fine for a reader who
    // lands on it, a near-duplicate of those desks for a crawler. Index it once it has
    // reporting of its own.
    ...(hasOwnStories ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function SectionPage({
  params,
  searchParams,
}: SectionProps) {
  const { section } = await params;
  const title = section.charAt(0).toUpperCase() + section.slice(1);
  const page = pageNumber((await searchParams).page);
  const { stories: direct, total } = await listPublishedInSection(section, {
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });
  // A page past the end has no stories, and neither does a desk that never
  // had any; only the first of those is a wrong address.
  if (!sectionExists(section, total) || (page > 1 && !direct.length))
    notFound();
  const stories = direct.length
    ? page === 1
      ? direct.slice(0, DECK_SIZE)
      : []
    : (await listPublished(4));
  const listed = page === 1 ? direct.slice(DECK_SIZE) : direct;

  return (
    <main>
      <SiteHeader />
      <header className="section-hero shell">
        <p className="eyebrow">Section</p>
        <h1>{title}</h1>
        <p>
          {direct.length
            ? `The latest reporting and analysis from our ${title} desk.`
            : `Our ${title} desk is opening soon. Start with today’s essential reporting.`}
        </p>
      </header>
      {stories.length ? (
      <section className="section-list shell" aria-label={`${title} stories`}>
        <StoryDeck label={`${title} stories`}>
        {stories.map((article, index) => (
          <article className="section-story" key={article.slug}>
            <div>
              <span className="story-index">
                {String(index + 1).padStart(2, '0')}
              </span>
              <p className="eyebrow">{article.section}</p>
              <h2>
                <Link href={`/article/${article.slug}`}>{article.title}</Link>
              </h2>
              <p>{article.dek}</p>
              <span className="source-note">
                <ArticleTime article={article} separator="after" />
                By {article.author} · {article.readingMinutes} min
              </span>
            </div>
            <Link href={`/article/${article.slug}`} className="section-image photo-frame ratio-card">
              <Image
                src={article.imageUrl}
                alt={article.imageAlt}
                fill
                sizes="(max-width: 700px) 100vw, 34vw"
              />
              <span className="photo-caption">
                {editorialAssetLabel(
                  editorialAssetForArticle(article),
                )}{' '}
                · {editorialAssetForArticle(article).credit}
              </span>
            </Link>
          </article>
        ))}
        </StoryDeck>
      </section>
      ) : null}
      {listed.length ? (
        <section
          className="section-archive shell"
          aria-label={`More ${title} stories`}
        >
          <StoryList stories={listed} />
          <Pager
            page={page}
            pages={Math.ceil(total / PAGE_SIZE)}
            href={(target) =>
              `/section/${section.toLowerCase()}${target > 1 ? `?page=${target}` : ''}`
            }
          />
        </section>
      ) : null}
      <SiteFooter />
    </main>
  );
}
