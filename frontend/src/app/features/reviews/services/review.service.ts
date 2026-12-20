import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../enviroments/enviroment";
import { finalize, Observable, of, shareReplay, tap } from "rxjs";
import { PaginatedReviews, Review, ReviewRequest } from "../models/review.model";


interface ReviewCacheEntry {
    reviewsPage: PaginatedReviews;
    expiresAt: number;
}

@Injectable({
    providedIn: 'root'
})
export class ReviewService {

    private readonly cacheDuration = 5 * 60 * 1000;
    private readonly reviewCache = new Map<string, ReviewCacheEntry>();
    private readonly inflightRequests = new Map<string, Observable<PaginatedReviews>>();
    private readonly pageSize = 10;
    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/attractions`;

    getReviewsByAttractionId(attractionId: number, page: number = 0): Observable<PaginatedReviews> {

        const cacheKey = `${attractionId}:${page}:${this.pageSize}`;
        const cacheEntry = this.reviewCache.get(cacheKey);

        //retursn the review if they are not expired
        if (cacheEntry && cacheEntry.expiresAt > Date.now()) {
            return of(cacheEntry.reviewsPage);
        }

        //remove expired cached entry
        if (cacheEntry) {
            this.reviewCache.delete(cacheKey);
        }

        const existingRequest = this.inflightRequests.get(cacheKey);
        if (existingRequest) {
            return existingRequest;
        }
        //fetch paginated reviews from the backend

        const requests$ = this.http.get<PaginatedReviews>(
            `${this.apiUrl}/${attractionId}/reviews`,
            {
                params: {
                    page: page,
                    size: this.pageSize
                }
            }
        ).pipe(

            tap(
                reviewsPage => {
                    this.reviewCache.set(cacheKey, {
                        reviewsPage,
                        expiresAt: Date.now() + this.cacheDuration
                    })
                }
            ),
            finalize(
                () => {
                    this.inflightRequests.delete(cacheKey);
                }
            ),
            shareReplay({
                bufferSize: 1,
                refCount: false
            })

        );
        this.inflightRequests.set(cacheKey, requests$);

        return requests$;

        // return this.http.get<Review[]>(
        //     `${this.apiUrl}/${attractionId}/reviews`
        // );
    }

    addReview(attractionId: number, request: ReviewRequest): Observable<Review> {
        return this.http.post<Review>(
            `${this.apiUrl}/${attractionId}/reviews`, request

        ).pipe(
            //invalidate cached pages for this attraction
            tap(() => {
                const cachePrefix = `${attractionId}:`;
                for (const key of this.reviewCache.keys()) {
                    if (key.startsWith(cachePrefix)) {
                        this.reviewCache.delete(key);
                    }
                }
            }

            )
        );
    }
}