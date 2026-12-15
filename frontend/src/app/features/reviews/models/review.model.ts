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