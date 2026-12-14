export interface Attraction {
    id: number;
    placeId: number;
    name: string;
    description: string | null;
    category: string | null;
    address: string | null;
    latitude: number | null;
    longitude: number | null;
    entryFee: number | null;
    imageUrl: number | null;
}