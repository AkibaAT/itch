import classNames from "classnames";
import React from "react";
import Icon from "renderer/basics/Icon";
import styles from "renderer/basics/GameReviews.module.css";
import { ReviewData } from "renderer/util/review-cache";

interface Props {
  reviewData?: ReviewData | null;
  loading?: boolean;
  error?: string | null;
}

class GameReviews extends React.PureComponent<Props> {
  override render() {
    const { reviewData, loading, error } = this.props;

    if (loading) {
      return (
        <div className={styles.reviewsContainer}>
          <div className={styles.reviewHeader}>
            <Icon icon="star" />
            Reviews
          </div>
          <div className={styles.loadingText}>Loading reviews...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className={styles.reviewsContainer}>
          <div className={styles.reviewHeader}>
            <Icon icon="star" />
            Reviews
          </div>
          <div className={styles.errorText}>Failed to load reviews</div>
        </div>
      );
    }

    if (!reviewData || reviewData.total_reviews === 0) {
      return (
        <div className={styles.reviewsContainer}>
          <div className={styles.reviewHeader}>
            <Icon icon="star" />
            Reviews
          </div>
          <div className={styles.loadingText}>No reviews available</div>
        </div>
      );
    }

    return (
      <div className={styles.reviewsContainer}>
        <div className={styles.reviewHeader}>
          <Icon icon="star" />
          Reviews
        </div>

        <div className={styles.ratingDisplay}>
          <div className={styles.starRating}>
            {this.renderStars(reviewData.average_rating || 0)}
          </div>
          <span className={styles.ratingText}>
            {reviewData.average_rating?.toFixed(1) || "N/A"}
          </span>
          <span className={styles.reviewCount}>
            ({reviewData.total_reviews} review
            {reviewData.total_reviews !== 1 ? "s" : ""})
          </span>
        </div>

        {reviewData.recent_reviews && reviewData.recent_reviews.length > 0 && (
          <div className={styles.recentReviewsSection}>
            {reviewData.recent_reviews.slice(0, 3).map((review) => (
              <div className={styles.recentReviewItem} key={review.id}>
                <div className={styles.reviewItemHeader}>
                  <span className={styles.reviewerName}>
                    {review.rater.name}
                  </span>
                  <div className={styles.reviewRating}>
                    {this.renderStars(review.rating, true)}
                  </div>
                </div>
                <div className={styles.reviewText}>
                  {this.stripHtml(review.review)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  private renderStars(rating: number, small: boolean = false): React.ReactNode {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(
          <span
            key={i}
            className={classNames(
              styles.star,
              styles.filled,
              small && styles.small
            )}
          >
            ★
          </span>
        );
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(
          <span
            key={i}
            className={classNames(
              styles.star,
              styles.filled,
              small && styles.small
            )}
          >
            ☆
          </span>
        );
      } else {
        stars.push(
          <span
            key={i}
            className={classNames(styles.star, small && styles.small)}
          >
            ☆
          </span>
        );
      }
    }

    return stars;
  }

  private stripHtml(html: string): string {
    // Simple HTML stripping for review text
    return html
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .trim();
  }
}

export default GameReviews;
