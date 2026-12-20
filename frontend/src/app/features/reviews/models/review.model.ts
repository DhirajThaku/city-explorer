export interface ReviewRequest {
    rating: number;
    comment: string;
}

export interface Review {
    id: number;
    userId: number;
    attractionId: number;
    rating: number;
    comment: string;
    createdAt: string;
    updatedAt: string;
}

export interface ReviewPageMetadata {
    size: number;
    number: number;
    totalElements: number;
    totalPages: number;
}

export interface PaginatedReviews {
    content: Review[];
    page: {
        size: number;
        number: number;
        totalElements: number;
        totalPages: number;
    };
}