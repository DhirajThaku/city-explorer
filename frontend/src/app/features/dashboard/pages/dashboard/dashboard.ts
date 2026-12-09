
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

import { PlaceService } from '../../../places/services/place.service';
import { Place } from '../../../places/models/place.model';

@Component({
    selector: 'app-dashboard',
    imports: [ReactiveFormsModule],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard {

    private readonly placeService = inject(PlaceService);

    readonly searchForm = new FormGroup({
        destination: new FormControl('', { nonNullable: true })
    });

    readonly places = signal<Place[]>([]);
    readonly isSearching = signal(false);
    readonly hasSearched = signal(false);
    readonly errorMessage = signal<string | null>(null);

    search(): void {

        const destination = this.searchForm.controls.destination.value.trim();

        if (!destination) {
            this.places.set([]);
            this.hasSearched.set(false);
            this.errorMessage.set(null);
            return;
        }

        this.isSearching.set(true);
        this.hasSearched.set(true);
        this.errorMessage.set(null);
        this.places.set([]);

        this.placeService.searchPlaces(destination)
            .pipe(
                finalize(() => this.isSearching.set(false))
            )
            .subscribe({
                next: (response) => {
                    this.places.set(response.content);
                },
                error: () => {
                    this.errorMessage.set(
                        'Unable to search destinations. Please try again.'
                    );
                }
            });
    }
}
