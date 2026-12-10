import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../enviroments/enviroment";
import { Place } from "../models/place.model";
import { PageResponse } from "../models/page-response.model";
import { Observable } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class PlaceService {

    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/places`;


    searchPlaces(
        name: string,
        page: number = 0,
        size: number = 10
    ): Observable<PageResponse<Place>> {
        const params = new HttpParams().
            set('name', name.trim())
            .set('page', page)
            .set('size', size);


        return this.http.get<PageResponse<Place>>(
            this.apiUrl,
            { params }
        );

    }
    getPlaceById(id: number): Observable<Place> {
        return this.http.get<Place>(`${this.apiUrl}/${id}`);
    }
}