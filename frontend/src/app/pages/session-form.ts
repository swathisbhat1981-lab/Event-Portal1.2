import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { EventService, SessionService, SpeakerService, VenueService } from '../core/services';
import { EventModel, SessionPayload, Speaker, Venue } from '../core/models';
import { controlError, toApiError } from '../core/error.util';

/** End date-time must be after the start date-time. */
function timeOrder(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDateTime')?.value;
  const end = group.get('endDateTime')?.value;
  return start && end && end <= start ? { dateOrder: 'End time must be after the start time' } : null;
}

@Component({
  selector: 'app-session-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title">{{ id ? 'Edit Session' : 'Schedule Session' }}</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-12">
          <label class="form-label">Session title *</label>
          <input class="form-control" formControlName="sessionTitle" [class.is-invalid]="err('sessionTitle')" />
          <div class="invalid-feedback">{{ err('sessionTitle') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Event *</label>
          <select class="form-select" formControlName="eventId" [class.is-invalid]="err('eventId')">
            <option [ngValue]="null">-- Select event --</option>
            @for (e of events(); track e.eventId) {
              <option [ngValue]="e.eventId">{{ e.eventName }}</option>
            }
          </select>
          <div class="invalid-feedback">{{ err('eventId') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Venue *</label>
          <select class="form-select" formControlName="venueId" [class.is-invalid]="err('venueId')">
            <option [ngValue]="null">-- Select venue --</option>
            @for (v of venues(); track v.venueId) {
              <option [ngValue]="v.venueId">{{ v.venueName }} (capacity {{ v.capacity }})</option>
            }
          </select>
          <div class="invalid-feedback">{{ err('venueId') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Speaker *</label>
          <select class="form-select" formControlName="speakerId" [class.is-invalid]="err('speakerId')">
            <option [ngValue]="null">-- Select speaker --</option>
            @for (s of speakers(); track s.speakerId) {
              <option [ngValue]="s.speakerId">{{ s.speakerName }}</option>
            }
          </select>
          <div class="invalid-feedback">{{ err('speakerId') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Start date and time *</label>
          <input type="datetime-local" class="form-control" formControlName="startDateTime" [class.is-invalid]="err('startDateTime')" />
          <div class="invalid-feedback">{{ err('startDateTime') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">End date and time *</label>
          <input type="datetime-local" class="form-control" formControlName="endDateTime" [class.is-invalid]="err('endDateTime') || timeError()" />
          <div class="invalid-feedback">{{ err('endDateTime') || timeError() }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Session capacity *</label>
          <input type="number" class="form-control" formControlName="sessionCapacity" [class.is-invalid]="err('sessionCapacity')" />
          <div class="invalid-feedback">{{ err('sessionCapacity') }}</div>
        </div>
      </div>
      <div class="form-text mt-2">
        The server rejects a session if the venue or speaker is already booked for an overlapping time,
        if it falls outside the event dates, or if its capacity is larger than the venue capacity.
      </div>
      <div class="mt-4">
        <button type="submit" class="btn btn-primary me-2" [disabled]="saving()">{{ id ? 'Update' : 'Save' }}</button>
        <a routerLink="/sessions" class="btn btn-secondary">Cancel</a>
      </div>
    </form>
  `
})
export class SessionForm {
  private readonly api = inject(SessionService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  events = signal<EventModel[]>([]);
  venues = signal<Venue[]>([]);
  speakers = signal<Speaker[]>([]);
  saving = signal(false);
  error = signal('');
  serverErrors = signal<Record<string, string>>({});

  form = this.fb.group({
    sessionTitle: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(150)]),
    eventId: this.fb.control<number | null>(null, [Validators.required]),
    venueId: this.fb.control<number | null>(null, [Validators.required]),
    speakerId: this.fb.control<number | null>(null, [Validators.required]),
    startDateTime: this.fb.nonNullable.control('', [Validators.required]),
    endDateTime: this.fb.nonNullable.control('', [Validators.required]),
    sessionCapacity: this.fb.control<number | null>(null, [Validators.required, Validators.min(1), Validators.max(100000)])
  }, { validators: timeOrder });

  constructor() {
    forkJoin({
      events: inject(EventService).getAll(),
      venues: inject(VenueService).getAll(),
      speakers: inject(SpeakerService).getAll()
    }).subscribe({
      next: (r) => { this.events.set(r.events); this.venues.set(r.venues); this.speakers.set(r.speakers); },
      error: (e) => this.error.set(toApiError(e).message)
    });

    if (this.id) {
      this.api.getById(Number(this.id)).subscribe({
        next: (s) => this.form.patchValue({
          sessionTitle: s.sessionTitle,
          eventId: s.event.eventId ?? null,
          venueId: s.venue.venueId ?? null,
          speakerId: s.speaker.speakerId ?? null,
          startDateTime: s.startDateTime.substring(0, 16),
          endDateTime: s.endDateTime.substring(0, 16),
          sessionCapacity: s.sessionCapacity
        }),
        error: (e) => this.error.set(toApiError(e).message)
      });
    }
  }

  err(name: string): string {
    return controlError(this.form.get(name), this.serverErrors()[name]);
  }

  timeError(): string {
    const end = this.form.get('endDateTime');
    return this.form.errors?.['dateOrder'] && end?.touched ? this.form.errors['dateOrder'] : '';
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body: SessionPayload = {
      sessionTitle: v.sessionTitle,
      startDateTime: v.startDateTime,
      endDateTime: v.endDateTime,
      sessionCapacity: Number(v.sessionCapacity),
      event: { eventId: Number(v.eventId) },
      venue: { venueId: Number(v.venueId) },
      speaker: { speakerId: Number(v.speakerId) }
    };
    this.saving.set(true);
    const request = this.id ? this.api.update(Number(this.id), body) : this.api.create(body);
    request.subscribe({
      next: () => this.router.navigate(['/sessions']),
      error: (e) => {
        const apiError = toApiError(e);
        this.error.set(apiError.message);
        this.serverErrors.set(apiError.fieldErrors);
        this.saving.set(false);
      }
    });
  }
}
