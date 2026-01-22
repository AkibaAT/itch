import classNames from "classnames";
import { Game } from "common/butlerd/messages";
import React from "react";
import IconButton from "renderer/basics/IconButton";
import styles from "renderer/basics/ReviewDialog.module.css";

interface ReviewData {
  total_reviews: number;
  average_rating: number | null;
  rating_distribution: {
    [key: string]: {
      count: number;
      percentage: number;
    };
  };
  recent_reviews: Array<{
    id: number;
    rating: number;
    review: string;
    published_at: string;
    rater: {
      id: number;
      name: string;
    };
  }>;
}

interface Review {
  id: number;
  rating: number;
  review: string;
  is_reviewed?: boolean;
  published_at: string;
  rater: {
    id: number;
    name: string;
  };
}

interface Props {
  game: Game;
  reviewData: ReviewData;
  onClose: () => void;
}

interface State {
  reviews: Review[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  currentPage: number;
  showAllRatings: boolean;
  ratingFilter: number | null;
  error: string | null;
}

class ReviewDialog extends React.PureComponent<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      reviews: props.reviewData.recent_reviews || [],
      loading: false,
      loadingMore: false,
      hasMore: true,
      currentPage: 1,
      showAllRatings: false,
      ratingFilter: null,
      error: null,
    };
  }

  override componentDidMount() {
    // Load the first page of reviews with current filters
    this.loadReviews(true);
  }

  loadReviews = async (reset: boolean = false) => {
    const { game } = this.props;
    const { currentPage, showAllRatings, ratingFilter } = this.state;

    if (reset) {
      this.setState({ loading: true, error: null });
    } else {
      this.setState({ loadingMore: true });
    }

    try {
      const params = new URLSearchParams();
      params.append("itch_game_id", game.id.toString());
      params.append("page", reset ? "1" : (currentPage + 1).toString());
      params.append("per_page", "20");
      params.append("show_all_ratings", showAllRatings ? "1" : "0");

      if (ratingFilter !== null) {
        params.append("rating_filter", ratingFilter.toString());
      }

      const response = await fetch(
        `https://fvn.li/api/game-reviews/paginated?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          mode: "cors",
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        const newReviews = data.reviews || [];

        this.setState({
          reviews: reset ? newReviews : [...this.state.reviews, ...newReviews],
          hasMore: data.pagination.has_more,
          currentPage: data.pagination.current_page,
          loading: false,
          loadingMore: false,
          error: null,
        });
      } else {
        throw new Error("Failed to load reviews");
      }
    } catch (err) {
      console.error("Error loading reviews:", err);
      this.setState({
        error: err instanceof Error ? err.message : "Failed to load reviews",
        loading: false,
        loadingMore: false,
      });
    }
  };

  handleFilterChange = (
    newShowAllRatings: boolean,
    newRatingFilter: number | null
  ) => {
    this.setState(
      {
        showAllRatings: newShowAllRatings,
        ratingFilter: newRatingFilter,
        currentPage: 1,
      },
      () => {
        this.loadReviews(true);
      }
    );
  };

  handleLoadMore = () => {
    if (!this.state.loadingMore && this.state.hasMore) {
      this.loadReviews(false);
    }
  };

  renderStars = (rating: number): string => {
    const roundedRating = Math.round(rating);
    let stars = "";

    for (let i = 1; i <= 5; i++) {
      if (i <= roundedRating) {
        stars += "★";
      } else {
        stars += "☆";
      }
    }

    return stars;
  };

  stripHtml = (html: string): string => {
    return html
      .replace(/<[^>]*>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .trim();
  };

  formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  override render() {
    const { reviewData, onClose } = this.props;
    const {
      reviews,
      loading,
      loadingMore,
      hasMore,
      showAllRatings,
      ratingFilter,
      error,
    } = this.state;

    return (
      <div className={styles.overlay} onClick={onClose}>
        <div
          className={styles.dialogContent}
          onClick={(e) => e.stopPropagation()}
        >
          <IconButton
            className={styles.closeButton}
            icon="cross"
            onClick={onClose}
          />

          <div className={styles.dialogHeader}>Reviews</div>

          <div className={styles.ratingSection}>
            <div className={styles.starRating}>
              {this.renderStars(reviewData.average_rating || 0)}
            </div>
            <div className={styles.ratingText}>
              {reviewData.average_rating?.toFixed(1) || "N/A"}
            </div>
            <div className={styles.reviewCount}>
              {reviewData.total_reviews} review
              {reviewData.total_reviews !== 1 ? "s" : ""}
            </div>
          </div>

          <div className={styles.filterSection}>
            <label className={styles.filterLabel}>
              <input
                className={styles.filterCheckbox}
                type="checkbox"
                checked={showAllRatings}
                onChange={(e) =>
                  this.handleFilterChange(e.target.checked, ratingFilter)
                }
              />
              Show all ratings
            </label>

            <label className={styles.filterLabel}>
              Filter by stars:
              <select
                className={styles.filterSelect}
                value={ratingFilter || ""}
                onChange={(e) =>
                  this.handleFilterChange(
                    showAllRatings,
                    e.target.value ? parseInt(e.target.value) : null
                  )
                }
              >
                <option value="">All ratings</option>
                <option value="5">★★★★★ (5 stars)</option>
                <option value="4">★★★★☆ (4 stars)</option>
                <option value="3">★★★☆☆ (3 stars)</option>
                <option value="2">★★☆☆☆ (2 stars)</option>
                <option value="1">★☆☆☆☆ (1 star)</option>
              </select>
            </label>
          </div>

          <div className={styles.reviewsContainer}>
            <div
              className={classNames(
                styles.contentWrapper,
                loading && reviews.length === 0 && styles.isLoading
              )}
            >
              {loading && reviews.length === 0 ? (
                <div className={styles.loadingMessage}>Loading reviews...</div>
              ) : error ? (
                <div className={styles.loadingMessage}>Error: {error}</div>
              ) : reviews.length === 0 ? (
                <div className={styles.loadingMessage}>
                  No reviews found with current filters.
                </div>
              ) : (
                <>
                  {reviews.map((review) => (
                    <div className={styles.reviewItem} key={review.id}>
                      <div className={styles.reviewHeader}>
                        <div className={styles.reviewerName}>
                          {review.rater.name}
                        </div>
                        <div className={styles.reviewStars}>
                          {this.renderStars(review.rating)}
                        </div>
                        <div className={styles.reviewDate}>
                          {this.formatDate(review.published_at)}
                        </div>
                      </div>
                      {review.is_reviewed && review.review && (
                        <div className={styles.reviewText}>
                          {this.stripHtml(review.review)}
                        </div>
                      )}
                    </div>
                  ))}

                  {hasMore && (
                    <button
                      className={styles.loadMoreButton}
                      onClick={this.handleLoadMore}
                      disabled={loadingMore}
                    >
                      {loadingMore ? "Loading more..." : "Load more reviews"}
                    </button>
                  )}
                </>
              )}
            </div>
            <div
              className={classNames(
                styles.loadingOverlay,
                loading && reviews.length > 0 && styles.visible
              )}
            >
              Updating reviews...
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ReviewDialog;
