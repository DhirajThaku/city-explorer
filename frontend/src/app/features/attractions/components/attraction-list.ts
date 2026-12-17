
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { AttractionService } from '../services/attraction.service';
import { Attraction } from '../models/attraction.model';
import { ReviewList } from '../../reviews/components/review-list/review-list';

@Component({
    selector: 'app-attraction-list',
    imports: [ReviewList],
    templateUrl: './attraction-list.html',
    styleUrl: './attraction-list.css'
})
export class AttractionList implements OnInit {

    private readonly attractionService = inject(AttractionService);

    readonly placeId = input.required<number>();

    readonly attractions = signal<Attraction[]>([]);
    readonly isLoading = signal(true);
    readonly errorMessage = signal<string | null>(null);

    ngOnInit(): void {
        this.loadAttractions();
    }

    private loadAttractions(): void {
        this.attractionService.getAttractionsByPlaceId(this.placeId()).subscribe({
            next: (attractions) => {
                this.attractions.set(attractions);
                this.isLoading.set(false);
            },
            error: () => {
                this.errorMessage.set(
                    'Unable to load attractions. Please try again.'
                );
                this.isLoading.set(false);
            }
        });
    }
}
