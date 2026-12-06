import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventService, RegistrationService } from '../core/services';
import { EventModel, RegistrationPayload, RegistrationStatus } from '../core/models';
import { PHONE_PATTERN, controlError, toApiError } from '../core/error.util';

@Component({
  selector: 'app-registration-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title">{{ id ? 'Edit Registration' : 'Register Attendee' }}</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label">Event *</label>
          <select class="form-select" formControlName="eventId" [class.is-invalid]="err('eventId')">
            <option [ngValue]="null">-- Select event --</option>
            @for (e of events(); track e.eventId) {
              <option [ngValue]="e.eventId">{{ e.eventName }} ({{ e.eventStatus }})</option>
            }
          </select>
          <div class="invalid-feedback">{{ err('eventId') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Attendee name *</label>
          <input class="form-control" formControlName="attendeeName" [class.is-invalid]="err('attendeeName')" />
          <div class="invalid-feedback">{{ err('attendeeName') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Attendee email *</label>
          <input class="form-control" formControlName="attendeeEmail" [class.is-invalid]="err('attendeeEmail')" />
          <div class="invalid-feedback">{{ err('attendeeEmail') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Phone *</label>
          <input class="form-control" formControlName="phone" [class.is-invalid]="err('phone')" />
          <div class="invalid-feedback">{{ err('phone') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Registration date *</label>
          <input type="date" class="form-control" formControlName="registrationDate" [class.is-invalid]="err('registrationDate')" />
          <div class="invalid-feedback">{{ err('registrationDate') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Status *</label>
          <select class="form-select" formControlName="registrationStatus">
            <option value="ACTIVE">ACTIVE</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
        </div>
      </div>
      <div class="form-text mt-2">
        The server rejects an ACTIVE registration when the event is full (capacity = total capacity of its
        sessions), when the event is closed, or when the same email is already registered.
      </div>
      <div class="mt-4">
        <button type="submit" class="btn btn-primary me-2" [disabled]="saving()">{{ id ? 'Update' : 'Register' }}</button>
        <a routerLink="/registrations" class="btn btn-secondary">Cancel</a>
      </div>
    </form>
  `
})
export class RegistrationForm {
  private readonly api = inject(RegistrationService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  readonly id = this.route.snapshot.paramMap.get('id');

  events = signal<EventModel[]>([]);
  saving = signal(false);
  error = signal('');
  serverErrors = signal<Record<string, string>>({});

  form = this.fb.group({
    eventId: this.fb.control<number | null>(null, [Validators.required]),
    attendeeName: this.fb.nonNullable.control('', [Validators.required, Validators.maxLength(100)]),
    attendeeEmail: this.fb.nonNullable.control('', [Validators.required, Validators.email, Validators.maxLength(120)]),
    phone: this.fb.nonNullable.control('', [Validators.required, Validators.pattern(PHONE_PATTERN)]),
    registrationDate: this.fb.nonNullable.control(new Date().toISOString().substring(0, 10), [Validators.required]),
    registrationStatus: this.fb.nonNullable.control<RegistrationStatus>('ACTIVE', [Validators.required])
  });

  constructor() {
    inject(EventService).getAll().subscribe({
      next: (l) => this.events.set(l),
      error: (e) => this.error.set(toApiError(e).message)
    });

    const preselected = this.route.snapshot.queryParamMap.get('eventId');
    if (preselected && !this.id) {
      this.form.patchValue({ eventId: Number(preselected) });
    }

    if (this.id) {
      this.api.getById(Number(this.id)).subscribe({
        next: (r) => this.form.patchValue({
          eventId: r.event.eventId ?? null,
          attendeeName: r.attendeeName,
          attendeeEmail: r.attendeeEmail,
          phone: r.phone,
          registrationDate: r.registrationDate,
          registrationStatus: r.registrationStatus
        }),
        error: (e) => this.error.set(toApiError(e).message)
      });
    }
  }

  err(name: string): string {
    return controlError(this.form.get(name), this.serverErrors()[name]);
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const body: RegistrationPayload = {
      attendeeName: v.attendeeName,
      attendeeEmail: v.attendeeEmail,
      phone: v.phone,
      registrationDate: v.registrationDate,
      registrationStatus: v.registrationStatus,
      event: { eventId: Number(v.eventId) }
    };
    this.saving.set(true);
    const request = this.id ? this.api.update(Number(this.id), body) : this.api.create(body);
    request.subscribe({
      next: () => this.router.navigate(['/registrations']),
      error: (e) => {
        const apiError = toApiError(e);
        this.error.set(apiError.message);
        this.serverErrors.set(apiError.fieldErrors);
        this.saving.set(false);
      }
    });
  }
}
