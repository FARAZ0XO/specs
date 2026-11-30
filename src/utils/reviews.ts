import type { ReviewRecord } from '../types/eyewear';

export interface ReviewStats {
  totalCount: number;
  averageRating: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface ReviewFormInput {
  authorName: string;
  city: string;
  frameId: string;
  lensLabel: string;
  rating: number;
  title: string;
  comment: string;
}

export interface ReviewValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ReviewFormInput, string>>;
}

export function calculateReviewStats(reviews: ReviewRecord[]): ReviewStats {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  if (reviews.length === 0) {
    return {
      totalCount: 0,
      averageRating: 0,
      distribution,
    };
  }

  let sum = 0;
  for (const review of reviews) {
    const clamped = Math.min(5, Math.max(1, Math.round(review.rating))) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    distribution[clamped] += 1;
    sum += clamped;
  }

  return {
    totalCount: reviews.length,
    averageRating: Math.round((sum / reviews.length) * 10) / 10,
    distribution,
  };
}

export function filterReviews(
  reviews: ReviewRecord[],
  frameFilter: string,
  ratingFilter: number | 'all',
): ReviewRecord[] {
  return reviews.filter((review) => {
    if (frameFilter !== 'all' && review.frameId !== frameFilter) {
      return false;
    }
    if (ratingFilter !== 'all' && Math.round(review.rating) !== ratingFilter) {
      return false;
    }
    return true;
  });
}

export function validateReviewForm(
  input: ReviewFormInput,
): ReviewValidationResult {
  const errors: Partial<Record<keyof ReviewFormInput, string>> = {};

  if (input.authorName.trim().length < 2) {
    errors.authorName = 'Please enter your name.';
  }
  if (input.city.trim().length < 2) {
    errors.city = 'Please enter your city or neighbourhood.';
  }
  if (!input.frameId.trim()) {
    errors.frameId = 'Select the frame you purchased.';
  }
  if (input.rating < 1 || input.rating > 5) {
    errors.rating = 'Select a rating between 1 and 5 stars.';
  }
  if (input.title.trim().length < 3) {
    errors.title = 'Enter a short headline for your review.';
  }
  if (input.comment.trim().length < 10) {
    errors.comment = 'Share at least 10 characters about comfort, fit, or lenses.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
