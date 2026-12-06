import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EventService, RegistrationService, SessionService } from '../core/services';
import { EventModel, EventSummary, Registration, Session } from '../core/models';
import { toApiError } from '../core/error.util';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-event-detail',
  imports: [RouterLink, DatePipe, StatusBadge],
  template: `
    <h2 class="page-title">Event Details</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }

    @if (event(); as e) {
      <div class="panel mb-4">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
          <div>
            <h4 class="mb-1">{{ e.eventName }} <small class="text-muted">({{ e.eventCode }})</small></h4>
            <app-status-badge [status]="e.eventStatus" />
            <span class="ms-2 text-muted">{{ e.eventType }}</span>
          </div>
          <div>
            <a [routerLink]="['/events', e.eventId, 'edit']" class="btn btn-warning me-2">Edit</a>
            <a routerLink="/events" class="btn btn-secondary">Back to list</a>
          </div>
        </div>
        <p class="mt-3 mb-1"><strong>Dates:</strong> {{ e.startDate | date: 'dd MMM yyyy' }} - {{ e.endDate | date: 'dd MMM yyyy' }}</p>
        <p class="mb-0"><strong>Description:</strong> {{ e.description || '-' }}</p>
      </div>
    }

    @if (summary(); as s) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3"><div class="card stat-card p-3 text-center"><div class="stat-number">{{ s.sessionCount }}</div>Sessions</div></div>
        <div class="col-6 col-md-3"><div class="card stat-card p-3 text-center"><div class="stat-number">{{ s.totalCapacity }}</div>Total capacity</div></div>
        <div class="col-6 col-md-3"><div class="card stat-card p-3 text-center"><div class="stat-number text-success">{{ s.activeRegistrations }}</div>Active registrations</div></div>
        <div class="col-6 col-md-3"><div class="card stat-card p-3 text-center"><div class="stat-number text-primary">{{ s.availableSeats }}</div>Seats available</div></div>
      </div>
    }

    <div class="panel mb-4">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h5 class="mb-0">Sessions</h5>
        <a routerLink="/sessions/new" class="btn btn-sm btn-primary">+ Schedule Session</a>
      </div>
      <div class="table-responsive">
        <table class="table table-striped align-middle mb-0">
          <thead><tr><th>Title</th><th>Start</th><th>End</th><th>Venue</th><th>Speaker</th><th>Capacity</th></tr></thead>
          <tbody>
            @for (s of sessions(); track s.sessionId) {
              <tr>
                <td>{{ s.sessionTitle }}</td>
                <td>{{ s.startDateTime | date: 'dd MMM, HH:mm' }}</td>
                <td>{{ s.endDateTime | date: 'dd MMM, HH:mm' }}</td>
                <td>{{ s.venue.venueName }}</td>
                <td>{{ s.speaker.speakerName }}</td>
                <td>{{ s.sessionCapacity }}</td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="text-center text-muted">No sessions scheduled yet</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <div class="panel">
      <div class="d-flex justify-content-between align-items-center mb-2">
        <h5 class="mb-0">Registrations</h5>
        <a [routerLink]="['/registrations/new']" [queryParams]="{ eventId: eventId }" class="btn btn-sm btn-primary">+ Register Attendee</a>
      </div>
      <div class="table-responsive">
        <table class="table table-striped align-middle mb-0">
          <thead><tr><th>Attendee</th><th>Email</th><th>Phone</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            @for (r of registrations(); track r.registrationId) {
              <tr>
                <td>{{ r.attendeeName }}</td>
                <td>{{ r.attendeeEmail }}</td>
                <td>{{ r.phone }}</td>
                <td>{{ r.registrationDate | date: 'dd MMM yyyy' }}</td>
                <td><app-status-badge [status]="r.registrationStatus" /></td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="text-center text-muted">No registrations yet</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class EventDetail {
  readonly eventId = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
  event = signal<EventModel | null>(null);
  summary = signal<EventSummary | null>(null);
  sessions = signal<Session[]>([]);
  registrations = signal<Registration[]>([]);
  error = signal('');

  constructor() {
    const events = inject(EventService);
    const sessions = inject(SessionService);
    const registrations = inject(RegistrationService);
    const fail = (e: unknown) => this.error.set(toApiError(e).message);

    events.getById(this.eventId).subscribe({ next: (e) => this.event.set(e), error: fail });
    events.getSummary(this.eventId).subscribe({ next: (s) => this.summary.set(s), error: fail });
    sessions.getByEvent(this.eventId).subscribe({ next: (l) => this.sessions.set(l), error: fail });
    registrations.getByEvent(this.eventId).subscribe({ next: (l) => this.registrations.set(l), error: fail });
  }
}
