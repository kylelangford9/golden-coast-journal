import type { Metadata } from 'next';
import { Search } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { Pager, StoryList, pageNumber } from '@/components/story-list';
import { searchPublished } from '@/lib/repository';

type SearchProps = {
  searchParams: Promise<{
    q?: string | string[];
    page?: string | string[];
  }>;
};

const PAGE_SIZE = 24;

export const metadata: Metadata = {
  title: 'Search',
  description: 'Search reporting from The Golden Coast Journal.',
  alternates: { canonical: '/search' },
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }: SearchProps) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const page = pageNumber(params.page);
  const needle = q.trim();
  const { stories, total } = needle
    ? await searchPublished(needle, {
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      })
    : { stories: [], total: 0 };
  return (
    <main>
      <SiteHeader />
      <section className="search-page shell">
        <p className="eyebrow">Journal archive</p>
        <h1>Search</h1>
        <form action="/search" className="search-page-form">
          <Search size={21} />
          <input
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search stories…"
            aria-label="Search stories"
          />
          <button type="submit">Search</button>
        </form>
        <p className="result-count">
          {needle
            ? total || page === 1
              ? `${total} ${total === 1 ? 'story' : 'stories'} for “${needle}”`
              : 'There are no more stories on this page.'
            : 'Enter a topic, place or headline.'}
        </p>
        <StoryList stories={stories} />
        <Pager
          page={page}
          pages={Math.ceil(total / PAGE_SIZE)}
          href={(target) =>
            `/search?q=${encodeURIComponent(needle)}&page=${target}`
          }
        />
      </section>
      <SiteFooter />
    </main>
  );
}
