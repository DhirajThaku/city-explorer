import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { ReviewService } from "../../services/review.service";
import { Component, inject, input, output, signal } from "@angular/core";
import { AuthService } from "../../../../core/services/auth";
import { finalize } from "rxjs";



@Component({
    selector: 'app-review-form',
    imports: [ReactiveFormsModule],
    templateUrl: './review-form.html',
    styleUrl: './review-form.css'
})
export class ReviewForm {

    private readonly reviewService = inject(ReviewService);
    readonly authService = inject(AuthService);

    readonly attractionId = input.required<number>();

    readonly reviewSubmitted = output<void>();
    readonly isLoading = signal(false);
    readonly errorMessage = signal('');
    readonly successMessage = signal('');


    readonly reviewForm = new FormGroup({
        rating: new FormControl<number | null>(null, {
            validators: [
                Validators.required,
                Validators.min(1),
                Validators.max(5)
            ]
        }),
        comment: new FormControl('', {
            nonNullable: true,
            validators: [
                Validators.required,
                Validators.maxLength(2000)
            ]
        })
    });

    onSubmit(): void {
        if (this.reviewForm.invalid || this.isLoading()) {
            this.reviewForm.markAllAsTouched();
            return;
        }

        this.errorMessage.set('');
        this.successMessage.set('');
        this.isLoading.set(true);

        const request = {
            rating: this.reviewForm.controls.rating.value!,
            comment: this.reviewForm.controls.comment.value.trim()
        };


        this.reviewService.addReview(this.attractionId(), request)
            .pipe(
                finalize(() => this.isLoading.set(false))
            )
            .subscribe({

                next: () => {
                    this.reviewForm.reset();
                    this.successMessage.set('Your review has been submitted successfully.');
                    this.reviewSubmitted.emit();
                },
                error: error => {
                    this.errorMessage.set(
                        error.error?.message || 'Unable to submit your review. Please try again.'
                    );
                }
            });


    }

}