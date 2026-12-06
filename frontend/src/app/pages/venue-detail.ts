import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { VenueService } from '../core/services';
import { Venue } from '../core/models';
import { toApiError } from '../core/error.util';

@Component({
  selector: 'app-venue-detail',
  imports: [RouterLink],
  template: `
    <h2 class="page-title">Venue Details</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    @if (venue(); as v) {
      <div class="panel">
        <h4>{{ v.venueName }} <small class="text-muted">({{ v.venueCode }})</small></h4>
        <dl class="row mt-3 mb-0">
          <dt class="col-sm-3">Address</dt><dd class="col-sm-9">{{ v.address }}</dd>
          <dt class="col-sm-3">City</dt><dd class="col-sm-9">{{ v.city }}</dd>
          <dt class="col-sm-3">Capacity</dt><dd class="col-sm-9">{{ v.capacity }}</dd>
          <dt class="col-sm-3">Facilities</dt><dd class="col-sm-9">{{ v.facilities || '-' }}</dd>
        </dl>
        <div class="mt-3">
          <a [routerLink]="['/venues', v.venueId, 'edit']" class="btn btn-warning me-2">Edit</a>
          <a routerLink="/venues" class="btn btn-secondary">Back to list</a>
        </div>
      </div>
    }
  `
})
export class VenueDetail {
  venue = signal<Venue | null>(null);
  error = signal('');

  constructor() {
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    inject(VenueService).getById(id).subscribe({
      next: (v) => this.venue.set(v),
      error: (e) => this.error.set(toApiError(e).message)
    });
  }
}
