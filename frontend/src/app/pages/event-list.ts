import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventService } from '../core/services';
import { EVENT_STATUSES, EventModel } from '../core/models';
import { toApiError } from '../core/error.util';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-event-list',
  imports: [RouterLink, DatePipe, ConfirmDialog, StatusBadge],
  template: `
    <h2 class="page-title">Events</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <div class="d-flex flex-wrap gap-2 justify-content-between mb-3">
      <div class="d-flex flex-wrap gap-2">
        <input #q class="form-control w-auto" placeholder="Search code, name or type..." (input)="search.set(q.value)" />
        <select #st class="form-select w-auto" (change)="status.set(st.value)">
          <option value="">All statuses</option>
          @for (s of statuses; track s) {
            <option [value]="s">{{ s }}</option>
          }
        </select>
      </div>
      <a routerLink="/events/new" class="btn btn-primary">+ Add Event</a>
    </div>
    <div class="panel table-responsive">
      <table class="table table-striped align-middle mb-0">
        <thead>
          <tr><th>Code</th><th>Name</th><th>Type</th><th>Dates</th><th>Status</th><th style="width: 210px">Actions</th></tr>
        </thead>
        <tbody>
          @if (loading()) {
            <tr><td colspan="6" class="text-center text-muted">Loading...</td></tr>
          }
          @for (e of filtered(); track e.eventId) {
            <tr>
              <td>{{ e.eventCode }}</td>
              <td>{{ e.eventName }}</td>
              <td>{{ e.eventType }}</td>
              <td>{{ e.startDate | date: 'dd MMM yyyy' }} - {{ e.endDate | date: 'dd MMM yyyy' }}</td>
              <td><app-status-badge [status]="e.eventStatus" /></td>
              <td>
                <a class="btn btn-sm btn-info me-1" [routerLink]="['/events', e.eventId]">View</a>
                <a class="btn btn-sm btn-warning me-1" [routerLink]="['/events', e.eventId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-danger" (click)="toDelete.set(e)">Delete</button>
              </td>
            </tr>
          } @empty {
            @if (!loading()) {
              <tr><td colspan="6" class="text-center text-muted">No events found</td></tr>
            }
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="toDelete() !== null"
      title="Delete event"
      [message]="'Are you sure you want to delete ' + (toDelete()?.eventName ?? '') + '?'"
      (confirmed)="confirmDelete()"
      (cancelled)="toDelete.set(null)" />
  `
})
export class EventList {
  private readonly api = inject(EventService);
  readonly statuses = EVENT_STATUSES;
  events = signal<EventModel[]>([]);
  loading = signal(true);
  error = signal('');
  search = signal('');
  status = signal('');
  toDelete = signal<EventModel | null>(null);

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const st = this.status();
    return this.events().filter((e) =>
      (!st || e.eventStatus === st) &&
      (!q || [e.eventCode, e.eventName, e.eventType].some((x) => x.toLowerCase().includes(q))));
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => { this.events.set(list); this.loading.set(false); },
      error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); }
    });
  }

  confirmDelete(): void {
    const ev = this.toDelete();
    this.toDelete.set(null);
    if (!ev || ev.eventId === undefined) return;
    this.api.delete(ev.eventId).subscribe({
      next: () => { this.error.set(''); this.load(); },
      error: (e) => this.error.set(toApiError(e).message)
    });
  }
}
