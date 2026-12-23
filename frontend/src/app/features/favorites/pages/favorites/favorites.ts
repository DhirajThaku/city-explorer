import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { FavoriteService } from '../../services/favorite.service';
import { Favorite } from '../../models/favorite.model';

@Component({
    selector: 'app-favorites',
    imports: [RouterLink],
    templateUrl: './favorites.html',
    styleUrl: './favorites.css'
})
export class Favorites implements OnInit {

    private readonly favoriteService = inject(FavoriteService);

    readonly favorites = signal<Favorite[]>([]);
    readonly isLoading = signal(true);
    readonly errorMessage = signal<string | null>(null);
    readonly removingFavoriteIds = signal<Set<number>>(new Set());

    ngOnInit(): void {
        this.loadFavorites();
    }

    loadFavorites(): void {
        this.isLoading.set(true);
        this.errorMessage.set(null);

        this.favoriteService.getFavorites()
            .pipe(
                finalize(() => this.isLoading.set(false))
            )
            .subscribe({
                next: (favorites) => {
                    this.favorites.set(favorites);
                },
                error: () => {
                    this.errorMessage.set(
                        'Unable to load your favorites. Please try again.'
                    );
                }
            });
    }

    removeFavorite(placeId: number): void {
        if (this.removingFavoriteIds().has(placeId)) {
            return;
        }

        this.removingFavoriteIds.update(current => {
            const updated = new Set(current);
            updated.add(placeId);
            return updated;
        });

        this.favoriteService.removeFavorite(placeId)
            .pipe(
                finalize(() => {
                    this.removingFavoriteIds.update(current => {
                        const updated = new Set(current);
                        updated.delete(placeId);
                        return updated;
                    });
                })
            )
            .subscribe({
                next: () => {
                    this.favorites.update(current =>
                        current.filter(favorite => favorite.placeId !== placeId)
                    );
                },
                error: () => {
                    this.errorMessage.set(
                        'Unable to remove this favorite. Please try again.'
                    );
                }
            });
    }
}
