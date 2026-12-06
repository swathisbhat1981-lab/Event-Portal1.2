import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EventService } from '../core/services';
import { EVENT_STATUSES, EVENT_TYPES, EventStatus } from '../core/models';
import { controlError, toApiError } from '../core/error.util';

/** End date must not be before the start date. */
function dateOrder(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  return start && end && end < start ? { dateOrder: 'End date cannot be before the start date' } : null;
}

@Component({
  selector: 'app-event-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title">{{ id ? 'Edit Event' : 'Create Event' }}</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Event code *</label>
          <input class="form-control" formControlName="eventCode" [class.is-invalid]="err('eventCode')" />
          <div class="invalid-feedback">{{ err('eventCode') }}</div>
        </div>
        <div class="col-md-8">
          <label class="form-label">Event name *</label>
          <input class="form-control" formControlName="eventName" [class.is-invalid]="err('eventName')" />
          <div class="invalid-feedback">{{ err('eventName') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Event type *</label>
          <select class="form-select" formControlName="eventType" [class.is-invalid]="err('eventType')">
            <option value="">-- Select type --</option>
            @for (t of types; track t) {
              <option [value]="t">{{ t }}</option>
            }
          </select>
          <div class="invalid-feedback">{{ err('eventType') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Start date *</label>
          <input type="date" class="form-control" formControlName="startDate" [class.is-invalid]="err('startDate')" />
          <div class="invalid-feedback">{{ err('startDate') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">End date *</label>
          <input type="date" class="form-control" formControlName="endDate" [class.is-invalid]="err('endDate') || dateError()" />
          <div class="invalid-feedback">{{ err('endDate') || dateError() }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Status *</label>
          <select class="form-select" formControlName="eventStatus" [class.is-invalid]="err('eventStatus')">
            @for (s of statuses; track s) {
              <option [value]="s">{{ s }}</option>
            }
          </select>
          <div class="invalid-feedback">{{ err('eventStatus') }}</div>
        </div>
        <div class="col-12">
          <label class="form-label">Description</label>
          <textarea rows="3" class="form-control" formControlName="description" [class.is-invalid]="err('description')"></textarea>
          <div class="invalid-feedback">{{ err('description') }}</div>
        </div>
      </div>
      <div class="mt-4">
        <button type="submit" class="btn btn-primary me-2" [disabled]="saving()">{{ id ? 'Update' : 'Save' }}</button>
        <a routerLink="/events" class="btn btn-secondary">Cancel</a>
      </div>
    </form>
  `
})
export class EventForm {
  private readonly api = inject(EventService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');
  readonly types = EVENT_TYPES;
  readonly statuses = EVENT_STATUSES;

  saving = signal(false);
  error = signal('');
  serverErrors = signal<Record<string, string>>({});

  form = this.fb.nonNullable.group({
    eventCode: ['', [Validators.required, Validators.maxLength(20)]],
    eventName: ['', [Validators.required, Validators.maxLength(120)]],
    eventType: ['', [Validators.required, Validators.maxLength(40)]],
    startDate: ['', [Validators.required]],
    endDate: ['', [Validators.required]],
    description: ['', [Validators.maxLength(500)]],
    eventStatus: ['PLANNED' as EventStatus, [Validators.required]]
  }, { validators: dateOrder });

  constructor() {
    if (this.id) {
      this.api.getById(Number(this.id)).subscribe({
        next: (e) => this.form.patchValue({ ...e, description: e.description ?? '' }),
        error: (e) => this.error.set(toApiError(e).message)
      });
    }
  }

  err(name: string): string {
    return controlError(this.form.get(name), this.serverErrors()[name]);
  }

  dateError(): string {
    const end = this.form.get('endDate');
    return this.form.errors?.['dateOrder'] && end?.touched ? this.form.errors['dateOrder'] : '';
  }

  save(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const body = { ...raw, description: raw.description || null };
    this.saving.set(true);
    const request = this.id ? this.api.update(Number(this.id), body) : this.api.create(body);
    request.subscribe({
      next: () => this.router.navigate(['/events']),
      error: (e) => {
        const apiError = toApiError(e);
        this.error.set(apiError.message);
        this.serverErrors.set(apiError.fieldErrors);
        this.saving.set(false);
      }
    });
  }
}
