
import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { environment } from "../../../../enviroments/enviroment";
import { Observable } from "rxjs";
import { Attraction } from "../models/attraction.model";

@Injectable({
    providedIn: 'root'
})
export class AttractionService {

    private readonly http = inject(HttpClient);
    private readonly apiUrl = `${environment.apiUrl}/places`;

    getAttractionsByPlaceId(placeId: number): Observable<Attraction[]> {
        return this.http.get<Attraction[]>(
            `${this.apiUrl}/${placeId}/attractions`
        );
    }
}
