import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ArticleTime } from '@/components/article-time';
import type { Article } from '@/lib/content';
import { editorialAssetForArticle, editorialAssetLabel } from '@/lib/imagery';

/** Stories down the page, each with its picture: search results and desk archives. */
export function StoryList({ stories }: { stories: Article[] }) {
  return (
    <div className="search-results">
      {stories.map((article) => (
        <article key={article.slug}>
          <div>
            <p className="eyebrow">{article.section}</p>
            <h2>
              <Link href={`/article/${article.slug}`}>{article.title}</Link>
            </h2>
            <p>{article.dek}</p>
            <span className="source-note">
              <ArticleTime article={article} separator="after" />
              {article.readingMinutes} min read
            </span>
          </div>
          <Link
            href={`/article/${article.slug}`}
            className="search-image photo-frame ratio-card"
            aria-hidden
            tabIndex={-1}
          >
            <Image
              src={article.imageUrl}
              alt=""
              fill
              sizes="(max-width: 700px) 100vw, 30vw"
            />
            <span className="photo-caption">
              {editorialAssetLabel(editorialAssetForArticle(article))} ·{' '}
              {editorialAssetForArticle(article).credit}
            </span>
          </Link>
        </article>
      ))}
    </div>
  );
}

/** Reads ?page=, treating anything that is not a whole page number as page 1. */
export function pageNumber(value: string | string[] | undefined) {
  const page = typeof value === 'string' ? Number(value) : 1;
  return Number.isInteger(page) && page > 0 && page < 1000 ? page : 1;
}

export function Pager({
  page,
  pages,
  href,
}: {
  page: number;
  pages: number;
  href: (page: number) => string;
}) {
  if (pages < 2) return null;
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev">
          <ArrowLeft size={14} aria-hidden="true" /> Newer
        </Link>
      ) : (
        <span />
      )}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} rel="next">
          Older <ArrowRight size={14} aria-hidden="true" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
