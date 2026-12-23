export interface Favorite {
    favoriteId: number,
    placeId: number,
    placeName: string,
    state: string,
    country: string,
    description: string,
    imageUrl: string | null,
    type: string;
}