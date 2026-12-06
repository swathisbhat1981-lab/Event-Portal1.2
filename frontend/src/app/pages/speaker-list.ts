import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SpeakerService } from '../core/services';
import { Speaker } from '../core/models';
import { toApiError } from '../core/error.util';
import { ConfirmDialog } from '../shared/confirm-dialog';

@Component({
  selector: 'app-speaker-list',
  imports: [RouterLink, ConfirmDialog],
  template: `
    <h2 class="page-title">Speaker Directory</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    <div class="d-flex flex-wrap gap-2 justify-content-between mb-3">
      <input #q class="form-control w-auto" placeholder="Search name, organisation or expertise..." (input)="search.set(q.value)" />
      <a routerLink="/speakers/new" class="btn btn-primary">+ Add Speaker</a>
    </div>
    <div class="panel table-responsive">
      <table class="table table-striped align-middle mb-0">
        <thead>
          <tr><th>Name</th><th>Organisation</th><th>Email</th><th>Phone</th><th>Expertise</th><th style="width: 210px">Actions</th></tr>
        </thead>
        <tbody>
          @if (loading()) {
            <tr><td colspan="6" class="text-center text-muted">Loading...</td></tr>
          }
          @for (s of filtered(); track s.speakerId) {
            <tr>
              <td>{{ s.speakerName }}</td>
              <td>{{ s.organisation }}</td>
              <td>{{ s.email }}</td>
              <td>{{ s.phone }}</td>
              <td>{{ s.expertise }}</td>
              <td>
                <a class="btn btn-sm btn-info me-1" [routerLink]="['/speakers', s.speakerId]">View</a>
                <a class="btn btn-sm btn-warning me-1" [routerLink]="['/speakers', s.speakerId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-danger" (click)="toDelete.set(s)">Delete</button>
              </td>
            </tr>
          } @empty {
            @if (!loading()) {
              <tr><td colspan="6" class="text-center text-muted">No speakers found</td></tr>
            }
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog
      [open]="toDelete() !== null"
      title="Delete speaker"
      [message]="'Are you sure you want to delete ' + (toDelete()?.speakerName ?? '') + '?'"
      (confirmed)="confirmDelete()"
      (cancelled)="toDelete.set(null)" />
  `
})
export class SpeakerList {
  private readonly api = inject(SpeakerService);
  speakers = signal<Speaker[]>([]);
  loading = signal(true);
  error = signal('');
  search = signal('');
  toDelete = signal<Speaker | null>(null);

  filtered = computed(() => {
    const q = this.search().toLowerCase().trim();
    return this.speakers().filter((s) =>
      !q || [s.speakerName, s.organisation, s.expertise ?? ''].some((x) => x.toLowerCase().includes(q)));
  });

  constructor() {
    this.load();
  }

  load(): void {
    this.api.getAll().subscribe({
      next: (list) => { this.speakers.set(list); this.loading.set(false); },
      error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); }
    });
  }

  confirmDelete(): void {
    const s = this.toDelete();
    this.toDelete.set(null);
    if (!s || s.speakerId === undefined) return;
    this.api.delete(s.speakerId).subscribe({
      next: () => { this.error.set(''); this.load(); },
      error: (e) => this.error.set(toApiError(e).message)
    });
  }
}
