import { ArrowLeft, Star, ThumbsUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FRAME_CATALOG, LENS_OPTIONS } from '../data/frames';
import type { FrameProduct, ReviewRecord } from '../types/eyewear';
import {
  calculateReviewStats,
  filterReviews,
  validateReviewForm,
} from '../utils/reviews';

interface ReviewsPageProps {
  onBackToStore: () => void;
  onInspectFrame: (frame: FrameProduct) => void;
}

export function ReviewsPage({ onBackToStore, onInspectFrame }: ReviewsPageProps) {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [frameFilter, setFrameFilter] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  // Write Review form state
  const [composerOpen, setComposerOpen] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [city, setCity] = useState('');
  const [frameId, setFrameId] = useState(FRAME_CATALOG[0].id);
  const [lensLabel, setLensLabel] = useState(LENS_OPTIONS[1].label);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    fetch('/api/reviews')
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load reviews');
        return res.json();
      })
      .then((data: ReviewRecord[]) => {
        if (cancelled) return;
        setReviews(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Unable to load customer reviews right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => calculateReviewStats(reviews), [reviews]);
  const filteredReviews = useMemo(
    () => filterReviews(reviews, frameFilter, ratingFilter),
    [reviews, frameFilter, ratingFilter],
  );

  const handleHelpful = async (reviewId: string) => {
    if (votedIds[reviewId]) return;
    setVotedIds((prev) => ({ ...prev, [reviewId]: true }));

    try {
      const res = await fetch(
        `/api/reviews/${encodeURIComponent(reviewId)}/helpful`,
        { method: 'POST' },
      );
      if (res.ok) {
        const updated = (await res.json()) as ReviewRecord;
        setReviews((prev) =>
          prev.map((r) => (r.id === updated.id ? updated : r)),
        );
      }
    } catch {
      setVotedIds((prev) => ({ ...prev, [reviewId]: false }));
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitMessage(null);

    const validation = validateReviewForm({
      authorName,
      city,
      frameId,
      lensLabel,
      rating,
      title,
      comment,
    });

    if (!validation.valid) {
      setFormErrors(validation.errors as Record<string, string>);
      return;
    }

    setFormErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          city,
          frameId,
          lensLabel,
          rating,
          title,
          comment,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        throw new Error(errData.error || 'Could not submit review.');
      }

      const created = (await res.json()) as ReviewRecord;
      setReviews((prev) => [created, ...prev]);
      setAuthorName('');
      setCity('');
      setTitle('');
      setComment('');
      setRating(5);
      setComposerOpen(false);
      setFrameFilter('all');
      setRatingFilter('all');
      setSubmitMessage('Thank you — your review is now published.');
    } catch (err) {
      setFormErrors({
        comment:
          err instanceof Error
            ? err.message
            : 'Unable to publish review right now.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="reviews-page-heading"
      className="py-10 sm:py-14 bg-white min-h-[75vh]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Top Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E5E7EB]">
          <div className="space-y-3">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#111315] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Frames</span>
            </button>
            <h1
              id="reviews-page-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111315] [text-wrap:balance]"
            >
              Customer Reviews
            </h1>
            <p className="text-sm text-[#4B5563] max-w-xl">
              Verified fit, lens clarity, and delivery feedback from Specs
              Studio clients in Karachi and across Pakistan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setComposerOpen((prev) => !prev);
              setSubmitMessage(null);
            }}
            aria-expanded={composerOpen}
            className="min-h-[44px] px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {composerOpen ? 'Close Review Form' : 'Write a Review'}
          </button>
        </div>

        {submitMessage && (
          <div
            role="status"
            className="p-4 rounded-xl bg-[#F4F5F6] border border-[#E5E7EB] text-sm font-medium text-[#111315]"
          >
            {submitMessage}
          </div>
        )}

        {/* Rating Overview & Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-8 rounded-xl bg-[#F4F5F6] border border-[#E5E7EB]">
          <div className="md:col-span-4 flex flex-col justify-center space-y-2">
            <div className="flex items-baseline gap-2">
              <span
                data-testid="reviews-average"
                className="font-display text-4xl sm:text-5xl font-bold text-[#111315] tabular-nums"
              >
                {stats.averageRating.toFixed(1)}
              </span>
              <span className="text-sm text-[#4B5563]">/ 5.0</span>
            </div>

            <div className="flex items-center gap-1" aria-label={`Average rating ${stats.averageRating} out of 5`}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(stats.averageRating)
                      ? 'fill-[#1E3A5F] text-[#1E3A5F]'
                      : 'text-[#CBD5E1]'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>

            <p
              data-testid="reviews-total"
              className="text-xs text-[#4B5563] tabular-nums"
            >
              Based on {stats.totalCount} verified{' '}
              {stats.totalCount === 1 ? 'review' : 'reviews'}
            </p>
          </div>

          <div className="md:col-span-8 space-y-2.5">
            {([5, 4, 3, 2, 1] as const).map((starLevel) => {
              const count = stats.distribution[starLevel];
              const pct =
                stats.totalCount > 0
                  ? Math.round((count / stats.totalCount) * 100)
                  : 0;
              return (
                <button
                  key={starLevel}
                  type="button"
                  onClick={() =>
                    setRatingFilter((prev) =>
                      prev === starLevel ? 'all' : starLevel,
                    )
                  }
                  className="w-full flex items-center gap-3 text-xs group cursor-pointer"
                >
                  <span className="w-14 text-left font-medium text-[#111315] group-hover:text-[#1E3A5F] tabular-nums">
                    {starLevel} {starLevel === 1 ? 'Star' : 'Stars'}
                  </span>
                  <div className="flex-1 h-2 bg-white rounded-full overflow-hidden border border-[#E5E7EB]">
                    <div
                      className="h-full bg-[#1E3A5F] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-mono text-[#4B5563] tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Write a Review Form */}
        {composerOpen && (
          <form
            onSubmit={handleSubmitReview}
            noValidate
            data-testid="review-form"
            className="p-6 sm:p-8 rounded-xl border border-[#E5E7EB] bg-white space-y-5"
          >
            <h2 className="font-display text-lg font-bold text-[#111315]">
              Share Your Specs Studio Experience
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="rev-name"
                  className="block text-xs font-medium text-[#111315] mb-1"
                >
                  Your Name
                </label>
                <input
                  id="rev-name"
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Tariq Mahmood"
                  className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                />
                {formErrors.authorName && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.authorName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rev-city"
                  className="block text-xs font-medium text-[#111315] mb-1"
                >
                  City / Neighbourhood
                </label>
                <input
                  id="rev-city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. DHA Phase 6, Karachi"
                  className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
                />
                {formErrors.city && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="rev-frame"
                  className="block text-xs font-medium text-[#111315] mb-1"
                >
                  Frame Model
                </label>
                <select
                  id="rev-frame"
                  value={frameId}
                  onChange={(e) => setFrameId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:border-[#1E3A5F]"
                >
                  {FRAME_CATALOG.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.material})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="rev-lens"
                  className="block text-xs font-medium text-[#111315] mb-1"
                >
                  Lens Option
                </label>
                <select
                  id="rev-lens"
                  value={lensLabel}
                  onChange={(e) => setLensLabel(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg bg-white focus:outline-none focus:border-[#1E3A5F]"
                >
                  {LENS_OPTIONS.map((l) => (
                    <option key={l.id} value={l.label}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-medium text-[#111315] mb-1.5">
                Rating
              </span>
              <div className="inline-flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    aria-label={`Rate ${starValue} out of 5 stars`}
                    onClick={() => setRating(starValue)}
                    className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E5E7EB] hover:border-[#1E3A5F] cursor-pointer"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        starValue <= rating
                          ? 'fill-[#1E3A5F] text-[#1E3A5F]'
                          : 'text-[#CBD5E1]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="rev-title"
                className="block text-xs font-medium text-[#111315] mb-1"
              >
                Review Headline
              </label>
              <input
                id="rev-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize fit, frame finish, or delivery"
                className="w-full min-h-[44px] px-3 py-2 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
              />
              {formErrors.title && (
                <p className="mt-1 text-xs text-red-600">{formErrors.title}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="rev-comment"
                className="block text-xs font-medium text-[#111315] mb-1"
              >
                Your Review
              </label>
              <textarea
                id="rev-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How was the frame fit, lens clarity, or studio delivery?"
                className="w-full px-3 py-2.5 text-sm border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-[#1E3A5F]"
              />
              {formErrors.comment && (
                <p className="mt-1 text-xs text-red-600">
                  {formErrors.comment}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#4B5563] hover:text-[#111315] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[44px] px-6 py-2 text-sm font-medium text-white bg-[#1E3A5F] rounded-lg hover:bg-[#162D4A] disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Publishing...' : 'Publish Review'}
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E5E7EB]">
          <p className="text-xs text-[#4B5563] tabular-nums">
            Showing {filteredReviews.length} of {reviews.length} reviews
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <label htmlFor="filter-review-frame" className="sr-only">
              Filter reviews by frame
            </label>
            <select
              id="filter-review-frame"
              value={frameFilter}
              onChange={(e) => setFrameFilter(e.target.value)}
              className="min-h-[40px] px-3 py-1.5 text-xs bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg text-[#111315] cursor-pointer"
            >
              <option value="all">All Frames</option>
              {FRAME_CATALOG.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>

            <label htmlFor="filter-review-rating" className="sr-only">
              Filter reviews by rating
            </label>
            <select
              id="filter-review-rating"
              value={String(ratingFilter)}
              onChange={(e) =>
                setRatingFilter(
                  e.target.value === 'all' ? 'all' : Number(e.target.value),
                )
              }
              className="min-h-[40px] px-3 py-1.5 text-xs bg-[#F4F5F6] border border-[#E5E7EB] rounded-lg text-[#111315] cursor-pointer"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>

        {/* Review List */}
        {loading ? (
          <div className="py-12 text-center text-sm text-[#4B5563]">
            Loading verified customer reviews...
          </div>
        ) : loadError ? (
          <div className="py-12 text-center text-sm text-red-600">
            {loadError}
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <p className="text-sm font-medium text-[#111315]">
              No reviews match those filters yet.
            </p>
            <button
              type="button"
              onClick={() => {
                setFrameFilter('all');
                setRatingFilter('all');
              }}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-[#1E3A5F] bg-[#F4F5F6] rounded-lg cursor-pointer"
            >
              Reset review filters
            </button>
          </div>
        ) : (
          <div
            data-testid="reviews-list"
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {filteredReviews.map((review) => {
              const matchedFrame = FRAME_CATALOG.find(
                (f) => f.id === review.frameId,
              );
              const voted = Boolean(votedIds[review.id]);

              return (
                <article
                  key={review.id}
                  className="p-6 rounded-xl border border-[#E5E7EB] bg-white flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {/* Unboxed zero-pill metadata */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280]">
                      <span className="truncate">
                        {review.frameName} · {review.lensLabel}
                      </span>
                      {review.verifiedPurchase && (
                        <span className="font-medium text-[#1E3A5F] shrink-0">
                          Verified Order
                        </span>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= review.rating
                              ? 'fill-[#1E3A5F] text-[#1E3A5F]'
                              : 'text-[#CBD5E1]'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>

                    <h3 className="font-display text-base font-semibold text-[#111315]">
                      {review.title}
                    </h3>

                    <p className="text-sm text-[#4B5563] leading-relaxed">
                      {review.comment}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="text-[#4B5563]">
                      <span className="font-medium text-[#111315]">
                        {review.authorName}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{review.city}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {matchedFrame && (
                        <button
                          type="button"
                          onClick={() => onInspectFrame(matchedFrame)}
                          className="min-h-[36px] inline-flex items-center px-3 py-1 text-xs font-medium text-[#111315] bg-[#F4F5F6] rounded-md hover:bg-[#E5E7EB] cursor-pointer"
                        >
                          <span>View Frame</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleHelpful(review.id)}
                        disabled={voted}
                        className={`min-h-[36px] inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                          voted
                            ? 'border-[#1E3A5F] bg-[#1E3A5F]/10 text-[#1E3A5F]'
                            : 'border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111315]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="tabular-nums">
                          Helpful ({review.helpfulCount})
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
