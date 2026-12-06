import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { VenueService } from '../core/services';
import { controlError, toApiError } from '../core/error.util';

@Component({
  selector: 'app-venue-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title">{{ id ? 'Edit Venue' : 'Add Venue' }}</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Venue code *</label>
          <input class="form-control" formControlName="venueCode" [class.is-invalid]="err('venueCode')" />
          <div class="invalid-feedback">{{ err('venueCode') }}</div>
        </div>
        <div class="col-md-8">
          <label class="form-label">Venue name *</label>
          <input class="form-control" formControlName="venueName" [class.is-invalid]="err('venueName')" />
          <div class="invalid-feedback">{{ err('venueName') }}</div>
        </div>
        <div class="col-md-8">
          <label class="form-label">Address *</label>
          <input class="form-control" formControlName="address" [class.is-invalid]="err('address')" />
          <div class="invalid-feedback">{{ err('address') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">City *</label>
          <input class="form-control" formControlName="city" [class.is-invalid]="err('city')" />
          <div class="invalid-feedback">{{ err('city') }}</div>
        </div>
        <div class="col-md-4">
          <label class="form-label">Capacity *</label>
          <input type="number" class="form-control" formControlName="capacity" [class.is-invalid]="err('capacity')" />
          <div class="invalid-feedback">{{ err('capacity') }}</div>
        </div>
        <div class="col-md-8">
          <label class="form-label">Facilities</label>
          <input class="form-control" formControlName="facilities" [class.is-invalid]="err('facilities')" />
          <div class="invalid-feedback">{{ err('facilities') }}</div>
        </div>
      </div>
      <div class="mt-4">
        <button type="submit" class="btn btn-primary me-2" [disabled]="saving()">{{ id ? 'Update' : 'Save' }}</button>
        <a routerLink="/venues" class="btn btn-secondary">Cancel</a>
      </div>
    </form>
  `
})
export class VenueForm {
  private readonly api = inject(VenueService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  saving = signal(false);
  error = signal('');
  serverErrors = signal<Record<string, string>>({});

  form = this.fb.nonNullable.group({
    venueCode: ['', [Validators.required, Validators.maxLength(20)]],
    venueName: ['', [Validators.required, Validators.maxLength(100)]],
    address: ['', [Validators.required, Validators.maxLength(255)]],
    city: ['', [Validators.required, Validators.maxLength(60)]],
    capacity: [null as number | null, [Validators.required, Validators.min(1), Validators.max(100000)]],
    facilities: ['', [Validators.maxLength(255)]]
  });

  constructor() {
    if (this.id) {
      this.api.getById(Number(this.id)).subscribe({
        next: (v) => this.form.patchValue({ ...v, facilities: v.facilities ?? '' }),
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
    const raw = this.form.getRawValue();
    const body = { ...raw, capacity: Number(raw.capacity), facilities: raw.facilities || null };
    this.saving.set(true);
    const request = this.id ? this.api.update(Number(this.id), body) : this.api.create(body);
    request.subscribe({
      next: () => this.router.navigate(['/venues']),
      error: (e) => {
        const apiError = toApiError(e);
        this.error.set(apiError.message);
        this.serverErrors.set(apiError.fieldErrors);
        this.saving.set(false);
      }
    });
  }
}
