import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VenueService } from '../core/services';
import { Venue } from '../core/models';
import { toApiError } from '../core/error.util';
import { ConfirmDialog } from '../shared/confirm-dialog';

@Component({
  selector: 'app-venue-list',
  imports: [RouterLink, ConfirmDialog],
  template: `
    <h2 class="page-title">Venue Directory</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <div class="d-flex flex-wrap gap-2 justify-content-between mb-3">
      <input #q class="form-control w-auto" placeholder="Search code, name or city..." (input)="search.set(q.value)" />
      <a routerLink="/venues/new" class="btn btn-primary">+ Add Venue</a>
    </div>
    <div class="panel table-responsive">
      <table class="table table-striped align-middle mb-0">
        <thead>
          <tr><th>Code</th><th>Name</th><th>City</th><th>Capacity</th><th>Facilities</th><th style="width: 210px">Actions</th></tr>
        </thead>
        <tbody>
          @if (loading()) {
            <tr><td colspan="6" class="text-center text-muted">Loading...</td></tr>
          }
          @for (v of filtered(); track v.venueId) {
            <tr>
              <td>{{ v.venueCode }}</td>
              <td>{{ v.venueName }}</td>
              <td>{{ v.city }}</td>
              <td>{{ v.capacity }}</td>
              <td>{{ v.facilities }}</td>
              <td>
                <a class="btn btn-sm btn-info me-1" [routerLink]="['/venues', v.venueId]">View</a>
                <a class="btn btn-sm btn-warning me-1" [routerLink]="['/venues', v.venueId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-danger" (click)="toDelete.set(v)">Delete</button>
              </td>
            </tr>
          } @empty {
            @if (!loading()) {
              <tr><td colspan="6" class="text-center text-muted">No venues found</td></tr>
            }
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="toDelete() !== null"
      title="Delete venue"
      [message]="'Are you sure you want to delete ' + (toDelete()?.venueName ?? '') + '?'"
      (confirmed)="confirmDelete()"
      (cancelled)="toDelete.set(null)" />
  `
})
export class VenueList {
  private readonly api = inject(VenueService);
  venues = signal<Venue[]>([]);
  loading = signal(true);
  error = signal('');
  search = signal('');
  toDelete = signal<Venue | null>(null);

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    return this.venues().filter((v) =>
      !q || [v.venueCode, v.venueName, v.city].some((x) => x.toLowerCase().includes(q)));
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => { this.venues.set(list); this.loading.set(false); },
      error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); }
    });
  }

  confirmDelete(): void {
    const v = this.toDelete();
    this.toDelete.set(null);
    if (!v || v.venueId === undefined) return;
    this.api.delete(v.venueId).subscribe({
      next: () => { this.error.set(''); this.load(); },
      error: (e) => this.error.set(toApiError(e).message)
    });
  }
}
