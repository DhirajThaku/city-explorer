
import { Component, ElementRef, inject, input, signal, ViewChild } from "@angular/core";
import { DatePipe } from "@angular/common";
import { ReviewService } from "../../services/review.service";
import { Review } from "../../models/review.model";
import { ReviewForm } from "../review-form/review-form";

@Component({
    selector: 'app-review-list',
    imports: [DatePipe, ReviewForm],
    templateUrl: './review-list.html',
    styleUrl: './review-list.css'
})
export class ReviewList {

    @ViewChild('reviewsDialog')
    private reviewsDialog!: ElementRef<HTMLDialogElement>;

    private readonly reviewService = inject(ReviewService);

    readonly attractionId = input.required<number>();

    readonly reviews = signal<Review[]>([]);
    readonly isReviewFormOpen = signal(false);

    readonly isLoading = signal(false);
    readonly isLoadingMore = signal(false);
    readonly hasMoreReviews = signal(false);

    readonly errorMessage = signal<string | null>(null);

    private currentPage = 0;

    openReviews(): void {
        this.reviewsDialog.nativeElement.showModal();
        this.loadReviews();
    }

    closeReviews(): void {
        this.reviewsDialog.nativeElement.close();
        this.isReviewFormOpen.set(false);
    }

    openReviewForm(): void {
        this.isReviewFormOpen.set(true);
    }

    closeReviewForm(): void {
        this.isReviewFormOpen.set(false);
    }

    onReviewSubmitted(): void {
        this.isReviewFormOpen.set(false);

        // Reset pagination and reload the latest reviews
        this.reviews.set([]);
        this.currentPage = 0;

        this.loadReviews();
    }

    loadMoreReviews(): void {
        if (this.isLoadingMore() || this.isLoading() || !this.hasMoreReviews()) {
            return;
        }

        this.loadReviews(this.currentPage + 1, true);
    }

    private loadReviews(page: number = 0, append: boolean = false): void {

        if (this.isLoading() || this.isLoadingMore()) {
            return;
        }

        if (append) {
            this.isLoadingMore.set(true);
        } else {
            this.isLoading.set(true);
        }

        this.errorMessage.set(null);

        this.reviewService.getReviewsByAttractionId(
            this.attractionId(),
            page
        ).subscribe({

            next: (response) => {

                if (append) {
                    this.reviews.update(existingReviews => [
                        ...existingReviews,
                        ...response.content
                    ]);
                } else {
                    this.reviews.set(response.content);
                }

                this.currentPage = response.page.number;

                this.hasMoreReviews.set(
                    response.page.number + 1 < response.page.totalPages
                );

                this.isLoading.set(false);
                this.isLoadingMore.set(false);
            },

            error: () => {
                this.errorMessage.set(
                    'Unable to load reviews. Please try again.'
                );

                this.isLoading.set(false);
                this.isLoadingMore.set(false);
            }
        });
    }
}
