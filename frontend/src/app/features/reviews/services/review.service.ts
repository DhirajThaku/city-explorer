import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../enviroments/enviroment";
import { finalize, Observable, of, shareReplay, tap } from "rxjs";
import { Review, ReviewRequest } from "../models/review.model";


interface ReviewCacheEntry {
    reviews: Review[];
    expiresAt: number;
}

@Injectable({
    providedIn: 'root'
})
export class ReviewService {

    private readonly cacheDuration = 5 * 60 * 1000;
    private readonly reviewCache = new Map<number, ReviewCacheEntry>();
    private readonly inflightRequests = new Map<number, Observable<Review[]>>();

    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/attractions`;

    getReviewsByAttractionId(attractionId: number): Observable<Review[]> {

        const cacheEntry = this.reviewCache.get(attractionId);

        //retursn the review if they are not expired
        if (cacheEntry && cacheEntry.expiresAt > Date.now()) {
            return of(cacheEntry.reviews);
        }

        //remove expired cached entry
        if (cacheEntry) {
            this.reviewCache.delete(attractionId);
        }

        const existingRequest = this.inflightRequests.get(attractionId);
        if (existingRequest) {
            return existingRequest;
        }
        //fetch review from the backend

        const requests$ = this.http.get<Review[]>(
            `${this.apiUrl}/${attractionId}/reviews`
        ).pipe(

            tap(
                reviews => {
                    this.reviewCache.set(attractionId, {
                        reviews,
                        expiresAt: Date.now() + this.cacheDuration
                    })
                }
            ),
            finalize(
                () => {
                    this.inflightRequests.delete(attractionId);
                }
            ),
            shareReplay({
                bufferSize: 1,
                refCount: false
            })

        );
        this.inflightRequests.set(attractionId, requests$);

        return requests$;

        // return this.http.get<Review[]>(
        //     `${this.apiUrl}/${attractionId}/reviews`
        // );
    }

    addReview(attractionId: number, request: ReviewRequest): Observable<Review> {
        return this.http.post<Review>(
            `${this.apiUrl}/${attractionId}/reviews`, request

        ).pipe(
            //invalidate cached reviews
            tap(() => {

                this.inflightRequests.delete(attractionId);
            }

            )
        );
    }
}