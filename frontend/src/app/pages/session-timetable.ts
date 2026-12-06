import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SessionService } from '../core/services';
import { Session } from '../core/models';
import { toApiError } from '../core/error.util';
import { ConfirmDialog } from '../shared/confirm-dialog';

@Component({
  selector: 'app-session-timetable',
  imports: [RouterLink, DatePipe, ConfirmDialog],
  template: `
    <h2 class="page-title">Session Timetable</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <div class="d-flex flex-wrap gap-2 justify-content-between mb-3">
      <div class="d-flex flex-wrap gap-2">
        <input #q class="form-control w-auto" placeholder="Search title, venue or speaker..." (input)="search.set(q.value)" />
        <select #ev class="form-select w-auto" (change)="eventFilter.set(ev.value)">
          <option value="">All events</option>
          @for (e of eventNames(); track e) {
            <option [value]="e">{{ e }}</option>
          }
        </select>
      </div>
      <a routerLink="/sessions/new" class="btn btn-primary">+ Schedule Session</a>
    </div>

    @if (loading()) {
      <div class="text-muted">Loading...</div>
    }
    @for (g of groups(); track g.day) {
      <div class="panel mb-3">
        <h5 class="mb-3">{{ g.day | date: 'EEEE, dd MMMM yyyy' }}</h5>
        <div class="table-responsive">
          <table class="table table-striped align-middle mb-0">
            <thead>
              <tr><th>Time</th><th>Session</th><th>Event</th><th>Venue</th><th>Speaker</th><th>Capacity</th><th style="width: 150px">Actions</th></tr>
            </thead>
            <tbody>
              @for (s of g.items; track s.sessionId) {
                <tr>
                  <td>{{ s.startDateTime | date: 'HH:mm' }} - {{ s.endDateTime | date: 'HH:mm' }}</td>
                  <td>{{ s.sessionTitle }}</td>
                  <td>{{ s.event.eventName }}</td>
                  <td>{{ s.venue.venueName }}</td>
                  <td>{{ s.speaker.speakerName }}</td>
                  <td>{{ s.sessionCapacity }}</td>
                  <td>
                    <a class="btn btn-sm btn-warning me-1" [routerLink]="['/sessions', s.sessionId, 'edit']">Edit</a>
                    <button class="btn btn-sm btn-danger" (click)="toDelete.set(s)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @empty {
      @if (!loading()) {
        <div class="panel text-center text-muted">No sessions found</div>
      }
    }

    <app-confirm-dialog
      [open]="toDelete() !== null"
      title="Delete session"
      [message]="'Are you sure you want to delete ' + (toDelete()?.sessionTitle ?? '') + '?'"
      (confirmed)="confirmDelete()"
      (cancelled)="toDelete.set(null)" />
  `
})
export class SessionTimetable {
  private readonly api = inject(SessionService);
  sessions = signal<Session[]>([]);
  loading = signal(true);
  error = signal('');
  search = signal('');
  eventFilter = signal('');
  toDelete = signal<Session | null>(null);

  eventNames = computed(() => [...new Set(this.sessions().map((s) => s.event.eventName))].sort());

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    const ev = this.eventFilter();
    return this.sessions()
      .filter((s) =>
        (!ev || s.event.eventName === ev) &&
        (!q || [s.sessionTitle, s.venue.venueName, s.speaker.speakerName].some((x) => x.toLowerCase().includes(q))))
      .sort((a, b) => a.startDateTime.localeCompare(b.startDateTime));
  });

  /** Sessions grouped by calendar day. */
  groups = computed(() => {
    const map = new Map<string, Session[]>();
    for (const s of this.filtered()) {
      const day = s.startDateTime.substring(0, 10);
      const list = map.get(day) ?? [];
      list.push(s);
      map.set(day, list);
    }
    return [...map.entries()].map(([day, items]) => ({ day, items }));
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => { this.sessions.set(list); this.loading.set(false); },
      error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); }
    });
  }

  confirmDelete(): void {
    const s = this.toDelete();
    this.toDelete.set(null);
    if (!s || s.sessionId === undefined) return;
    this.api.delete(s.sessionId).subscribe({
      next: () => { this.error.set(''); this.load(); },
      error: (e) => this.error.set(toApiError(e).message)
    });
  }
}
