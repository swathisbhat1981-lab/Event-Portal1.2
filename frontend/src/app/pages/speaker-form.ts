import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SpeakerService } from '../core/services';
import { PHONE_PATTERN, controlError, toApiError } from '../core/error.util';

@Component({
  selector: 'app-speaker-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title">{{ id ? 'Edit Speaker' : 'Add Speaker' }}</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <form class="panel" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label">Speaker name *</label>
          <input class="form-control" formControlName="speakerName" [class.is-invalid]="err('speakerName')" />
          <div class="invalid-feedback">{{ err('speakerName') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Organisation *</label>
          <input class="form-control" formControlName="organisation" [class.is-invalid]="err('organisation')" />
          <div class="invalid-feedback">{{ err('organisation') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Email *</label>
          <input class="form-control" formControlName="email" [class.is-invalid]="err('email')" />
          <div class="invalid-feedback">{{ err('email') }}</div>
        </div>
        <div class="col-md-6">
          <label class="form-label">Phone *</label>
          <input class="form-control" formControlName="phone" [class.is-invalid]="err('phone')" />
          <div class="invalid-feedback">{{ err('phone') }}</div>
        </div>
        <div class="col-12">
          <label class="form-label">Expertise</label>
          <input class="form-control" formControlName="expertise" [class.is-invalid]="err('expertise')" />
          <div class="invalid-feedback">{{ err('expertise') }}</div>
        </div>
      </div>
      <div class="mt-4">
        <button type="submit" class="btn btn-primary me-2" [disabled]="saving()">{{ id ? 'Update' : 'Save' }}</button>
        <a routerLink="/speakers" class="btn btn-secondary">Cancel</a>
      </div>
    </form>
  `
})
export class SpeakerForm {
  private readonly api = inject(SpeakerService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  readonly id = inject(ActivatedRoute).snapshot.paramMap.get('id');

  saving = signal(false);
  error = signal('');
  serverErrors = signal<Record<string, string>>({});

  form = this.fb.nonNullable.group({
    speakerName: ['', [Validators.required, Validators.maxLength(100)]],
    organisation: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    phone: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
    expertise: ['', [Validators.maxLength(150)]]
  });

  constructor() {
    if (this.id) {
      this.api.getById(Number(this.id)).subscribe({
        next: (s) => this.form.patchValue({ ...s, expertise: s.expertise ?? '' }),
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
    const body = { ...raw, expertise: raw.expertise || null };
    this.saving.set(true);
    const request = this.id ? this.api.update(Number(this.id), body) : this.api.create(body);
    request.subscribe({
      next: () => this.router.navigate(['/speakers']),
      error: (e) => {
        const apiError = toApiError(e);
        this.error.set(apiError.message);
        this.serverErrors.set(apiError.fieldErrors);
        this.saving.set(false);
      }
    });
  }
}
