import { Component, inject, input, OnInit, signal } from "@angular/core";
import { ReviewService } from "../../services/review.service";
import { Review } from "../../models/review.model";
import { DatePipe } from "@angular/common";
import { ReviewForm } from "../review-form/review-form";

@Component({
    selector: 'app-review-list',
    imports: [DatePipe, ReviewForm],
    templateUrl: './review-list.html',
    styleUrl: './review-list.css'
})
export class ReviewList {

    private readonly reviewService = inject(ReviewService);

    readonly attractionId = input.required<number>();
    readonly isExpanded = signal(false);
    readonly reviews = signal<Review[]>([]);

    readonly isLoading = signal(true);
    readonly errorMessage = signal<string | null>(null);


    toggleReviews(): void {
        if (this.isExpanded()) {
            this.isExpanded.set(false);
            return;
        }

        this.isExpanded.set(true);


        this.loadReviews();

    }

    onReviewSubmitted(): void {
        this.loadReviews();
    }

    private loadReviews(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        this.reviewService.getReviewsByAttractionId(this.attractionId()).subscribe({
            next: (reviews) => {
                this.reviews.set(reviews);

                this.isLoading.set(false);
            },
            error: () => {
                this.errorMessage.set(
                    'Unable to load reviews. Please try again.'
                );
                this.isLoading.set(false);
            }
        });
    }

}