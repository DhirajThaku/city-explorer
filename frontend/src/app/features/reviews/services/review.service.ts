import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../enviroments/enviroment";
import { Observable } from "rxjs";
import { Review, ReviewRequest } from "../models/review.model";


@Injectable({
    providedIn: 'root'
})
export class ReviewService {

    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/attractions`;

    getReviewsByAttractionId(attractionId: number): Observable<Review[]> {
        return this.http.get<Review[]>(
            `${this.apiUrl}/${attractionId}/reviews`
        );
    }

    addReview(attractionId: number, request: ReviewRequest): Observable<Review> {
        return this.http.post<Review>(
            `${this.apiUrl}/${attractionId}/reviews`, request

        )
    }
}