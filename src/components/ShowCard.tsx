import { asset, type Show } from '../features/catalog';

interface CardProps {
  show: Show;
  bookmarked: boolean;
  trending?: boolean;
  headingLevel?: 2 | 3;
  onBookmark: (title: string) => void;
  onPlay: (show: Show) => void;
}

export function ShowMetadata({ show }: { show: Show }) {
  return (
    <div className="show-meta flex items-center">
      <span>{show.year}</span>
      <span className="meta-dot" aria-hidden="true" />
      <span className="meta-category flex items-center">
        <img src={asset(`assets/icon-category-${show.category === 'Movie' ? 'movie' : 'tv'}.svg`)} alt="" />
        {show.category}
      </span>
      <span className="meta-dot" aria-hidden="true" />
      <span>{show.rating}</span>
    </div>
  );
}

export function ShowCard({ show, bookmarked, trending = false, headingLevel = 3, onBookmark, onPlay }: CardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const images = show.thumbnail.regular;
  const trend = show.thumbnail.trending;
  return (
    <article className={`show-card min-w-0 ${trending ? 'trending-card' : 'regular-card'}`}>
      <div className="thumbnail relative isolate overflow-hidden rounded-lg">
        <picture>
          {trending && trend ? (
            <source media="(min-width: 640px)" srcSet={asset(trend.large)} />
          ) : (
            <>
              <source media="(min-width: 1024px)" srcSet={asset(images.large)} />
              <source media="(min-width: 640px)" srcSet={asset(images.medium)} />
            </>
          )}
          <img className="thumbnail-image block h-full w-full object-cover" src={asset(trending && trend ? trend.small : images.small)} alt="" loading={trending ? 'eager' : 'lazy'} />
        </picture>
        {trending && (
          <div className="trending-info show-info pointer-events-none">
            <ShowMetadata show={show} />
            <Heading>{show.title}</Heading>
          </div>
        )}
        <button type="button" className="play-trigger absolute inset-0 flex items-center justify-center" onClick={() => onPlay(show)} aria-label={`Play ${show.title} (preview)`}>
          <span className="play-pill flex items-center" aria-hidden="true">
            <img src={asset('assets/icon-play.svg')} alt="" width="30" height="30" />
            Play
          </span>
        </button>
        <button type="button" className="bookmark-button absolute flex items-center justify-center rounded-full" aria-label={`Bookmark ${show.title}`} aria-pressed={bookmarked} onClick={() => onBookmark(show.title)}>
          <span className="bookmark-icon" style={{ maskImage: `url(${asset(`assets/icon-bookmark-${bookmarked ? 'full' : 'empty'}.svg`)})` }} aria-hidden="true" />
        </button>
      </div>
      {!trending && (
        <div className="show-info">
          <ShowMetadata show={show} />
          <Heading>{show.title}</Heading>
        </div>
      )}
    </article>
  );
}
