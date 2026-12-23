
import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../enviroments/enviroment";
import { Observable } from "rxjs";
import { Favorite } from "../models/favorite.model";

@Injectable({
    providedIn: 'root'
})
export class FavoriteService {

    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/favorites`;

    getFavorites(): Observable<Favorite[]> {
        return this.http.get<Favorite[]>(this.apiUrl);
    }

    addFavorite(placeId: number): Observable<Favorite> {
        return this.http.post<Favorite>(
            `${this.apiUrl}/${placeId}`,
            {}
        );
    }

    removeFavorite(placeId: number): Observable<void> {
        return this.http.delete<void>(
            `${this.apiUrl}/${placeId}`
        );
    }
}
