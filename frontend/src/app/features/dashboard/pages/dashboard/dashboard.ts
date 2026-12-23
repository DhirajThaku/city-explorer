
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { finalize, timer } from 'rxjs';

import { PlaceService } from '../../../places/services/place.service';
import { Place } from '../../../places/models/place.model';
import { RouterLink } from '@angular/router';
import { FavoriteService } from '../../../favorites/services/favorite.service';

@Component({
    selector: 'app-dashboard',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

    ngOnInit(): void {
        this.loadFavorites();
    }
    readonly updatingFavoritePlaceIds = signal<Set<number>>(new Set());
    private readonly placeService = inject(PlaceService);

    readonly searchForm = new FormGroup({
        destination: new FormControl('', { nonNullable: true })
    });

    readonly places = signal<Place[]>([]);
    readonly isSearching = signal(false);
    readonly hasSearched = signal(false);
    readonly showSearchingLabel = signal(false);
    readonly errorMessage = signal<string | null>(null);

    private readonly favoriteService = inject(FavoriteService);

    readonly favoritePlaceIds = signal<Set<number>>(new Set());
    readonly favoriteError = signal<string | null>(null);

    search(): void {

        const destination = this.searchForm.controls.destination.value.trim();

        if (!destination) {
            this.places.set([]);
            this.hasSearched.set(false);
            this.errorMessage.set(null);
            return;
        }

        this.isSearching.set(true);
        this.showSearchingLabel.set(false);
        this.hasSearched.set(true);
        this.errorMessage.set(null);
        this.places.set([]);

        // Show loading feedback only if the request takes longer than 300ms.
        const loadingIndicator = timer(300).subscribe(() => {
            this.showSearchingLabel.set(true);
        });

        this.placeService.searchPlaces(destination)
            .pipe(
                finalize(() => {
                    loadingIndicator.unsubscribe();
                    this.isSearching.set(false);
                    this.showSearchingLabel.set(false);
                })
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

    loadFavorites(): void {
        this.favoriteService.getFavorites().subscribe({
            next: (favorites) => {
                this.favoritePlaceIds.set(
                    new Set(favorites.map(favorite => favorite.placeId))
                );
            },
            error: () => {
                this.favoriteError.set('Unable to load your favorites.');
            }
        });
    }
    isFavorite(placeId: number): boolean {
        return this.favoritePlaceIds().has(placeId);
    }


    toggleFavorite(placeId: number): void {
        // Prevent duplicate requests for the same place.
        if (this.updatingFavoritePlaceIds().has(placeId)) {
            return;
        }

        this.favoriteError.set(null);

        this.updatingFavoritePlaceIds.update(current => {
            const updated = new Set(current);
            updated.add(placeId);
            return updated;
        });

        if (this.isFavorite(placeId)) {
            this.favoriteService.removeFavorite(placeId)
                .pipe(
                    finalize(() => this.finishFavoriteUpdate(placeId))
                )
                .subscribe({
                    next: () => {
                        this.favoritePlaceIds.update(current => {
                            const updated = new Set(current);
                            updated.delete(placeId);
                            return updated;
                        });
                    },
                    error: () => {
                        this.favoriteError.set(
                            'Unable to remove favorite. Please try again.'
                        );
                    }
                });
        } else {
            this.favoriteService.addFavorite(placeId)
                .pipe(
                    finalize(() => this.finishFavoriteUpdate(placeId))
                )
                .subscribe({
                    next: () => {
                        this.favoritePlaceIds.update(current => {
                            const updated = new Set(current);
                            updated.add(placeId);
                            return updated;
                        });
                    },
                    error: () => {
                        this.favoriteError.set(
                            'Unable to add favorite. Please try again.'
                        );
                    }
                });
        }
    }

    private finishFavoriteUpdate(placeId: number): void {
        this.updatingFavoritePlaceIds.update(current => {
            const updated = new Set(current);
            updated.delete(placeId);
            return updated;
        });
    }


}
