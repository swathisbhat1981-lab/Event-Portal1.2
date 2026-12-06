import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EventService, RegistrationService } from '../core/services';
import { EventModel, Registration } from '../core/models';
import { toApiError } from '../core/error.util';
import { ConfirmDialog } from '../shared/confirm-dialog';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-registration-list',
  imports: [RouterLink, DatePipe, ConfirmDialog, StatusBadge],
  template: `
    <h2 class="page-title">Attendee Registrations</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <div class="d-flex flex-wrap gap-2 justify-content-between mb-3">
      <div class="d-flex flex-wrap gap-2">
        <input #q class="form-control w-auto" placeholder="Search name, email or event..." (input)="search.set(q.value)" />
        <select #ev class="form-select w-auto" (change)="eventFilter.set(ev.value)">
          <option value="">All events</option>
          @for (e of events(); track e.eventId) {
            <option [value]="e.eventId">{{ e.eventName }}</option>
          }
        </select>
        <select #st class="form-select w-auto" (change)="statusFilter.set(st.value)">
          <option value="">All statuses</option>
          <option value="ACTIVE">ACTIVE</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>
      <div>
        <button class="btn btn-outline-success me-2" (click)="exportCsv()" [disabled]="filtered().length === 0">Export CSV</button>
        <a routerLink="/registrations/new" class="btn btn-primary">+ Register Attendee</a>
      </div>
    </div>
    <p class="text-muted small">
      Showing {{ filtered().length }} of {{ registrations().length }} registrations
      ({{ activeCount() }} active in the list). Cancelled registrations do not use a seat.
    </p>

    <div class="panel table-responsive">
      <table class="table table-striped align-middle mb-0">
        <thead>
          <tr><th>Attendee</th><th>Email</th><th>Phone</th><th>Event</th><th>Date</th><th>Status</th><th style="width: 230px">Actions</th></tr>
        </thead>
        <tbody>
          @if (loading()) {
            <tr><td colspan="7" class="text-center text-muted">Loading...</td></tr>
          }
          @for (r of filtered(); track r.registrationId) {
            <tr>
              <td>{{ r.attendeeName }}</td>
              <td>{{ r.attendeeEmail }}</td>
              <td>{{ r.phone }}</td>
              <td>{{ r.event.eventName }}</td>
              <td>{{ r.registrationDate | date: 'dd MMM yyyy' }}</td>
              <td><app-status-badge [status]="r.registrationStatus" /></td>
              <td>
                <a class="btn btn-sm btn-warning me-1" [routerLink]="['/registrations', r.registrationId, 'edit']">Edit</a>
                @if (r.registrationStatus === 'ACTIVE') {
                  <button class="btn btn-sm btn-outline-danger me-1" (click)="toCancel.set(r)">Cancel</button>
                }
                <button class="btn btn-sm btn-danger" (click)="toDelete.set(r)">Delete</button>
              </td>
            </tr>
          } @empty {
            @if (!loading()) {
              <tr><td colspan="7" class="text-center text-muted">No registrations found</td></tr>
            }
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="toCancel() !== null"
      title="Cancel registration"
      [message]="'Cancel the registration of ' + (toCancel()?.attendeeName ?? '') + '? The seat will be released.'"
      confirmText="Yes, cancel it"
      (confirmed)="confirmCancel()"
      (cancelled)="toCancel.set(null)" />

    <app-confirm-dialog
      [open]="toDelete() !== null"
      title="Delete registration"
      [message]="'Permanently delete the registration of ' + (toDelete()?.attendeeName ?? '') + '?'"
      (confirmed)="confirmDelete()"
      (cancelled)="toDelete.set(null)" />
  `
})
export class RegistrationList {
  private readonly api = inject(RegistrationService);
  registrations = signal<Registration[]>([]);
  events = signal<EventModel[]>([]);
  loading = signal(true);
  error = signal('');
  search = signal('');
  eventFilter = signal('');
  statusFilter = signal('');
  toCancel = signal<Registration | null>(null);
  toDelete = signal<Registration | null>(null);

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const ev = this.eventFilter();
    const st = this.statusFilter();
    return this.registrations().filter((r) =>
      (!ev || String(r.event.eventId) === ev) &&
      (!st || r.registrationStatus === st) &&
      (!q || [r.attendeeName, r.attendeeEmail, r.event.eventName].some((x) => x.toLowerCase().includes(q))));
  });

  activeCount = computed(() => this.filtered().filter((r) => r.registrationStatus === 'ACTIVE').length);

  constructor() {
    inject(EventService).getAll().subscribe({ next: (l) => this.events.set(l) });
    this.load();
  }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => { this.registrations.set(list); this.loading.set(false); },
      error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); }
    });
  }

  confirmCancel(): void {
    const r = this.toCancel();
    this.toCancel.set(null);
    if (!r || r.registrationId === undefined) return;
    this.api.cancel(r.registrationId).subscribe({
      next: () => { this.error.set(''); this.load(); },
      error: (e) => this.error.set(toApiError(e).message)
    });
  }

  confirmDelete(): void {
    const r = this.toDelete();
    this.toDelete.set(null);
    if (!r || r.registrationId === undefined) return;
    this.api.delete(r.registrationId).subscribe({
      next: () => { this.error.set(''); this.load(); },
      error: (e) => this.error.set(toApiError(e).message)
    });
  }

  /** Downloads the currently filtered list as a CSV file. */
  exportCsv(): void {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const header = ['ID', 'Attendee', 'Email', 'Phone', 'Event', 'Registration date', 'Status'];
    const rows = this.filtered().map((r) =>
      [r.registrationId ?? '', r.attendeeName, r.attendeeEmail, r.phone, r.event.eventName,
        r.registrationDate, r.registrationStatus].map(esc).join(','));
    const csv = [header.map(esc).join(','), ...rows].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'registrations.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
