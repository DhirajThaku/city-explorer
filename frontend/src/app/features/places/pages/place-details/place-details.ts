
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PlaceService } from '../../services/place.service';
import { Place } from '../../models/place.model';
import { AttractionList } from '../../../attractions/components/attraction-list';

@Component({
  selector: 'app-place-details',
  imports: [AttractionList],
  templateUrl: './place-details.html',
  styleUrl: './place-details.css'
})
export class PlaceDetails implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly placeService = inject(PlaceService);

  readonly place = signal<Place | null>(null);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.errorMessage.set('Invalid place.');
      this.isLoading.set(false);
      return;
    }

    this.placeService.getPlaceById(id).subscribe({
      next: (place) => {
        this.place.set(place);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set(
          'Unable to load place details. Please try again.'
        );
        this.isLoading.set(false);
      }
    });
  }
}
