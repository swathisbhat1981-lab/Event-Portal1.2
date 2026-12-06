import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SpeakerService } from '../core/services';
import { Speaker } from '../core/models';
import { toApiError } from '../core/error.util';

@Component({
  selector: 'app-speaker-detail',
  imports: [RouterLink],
  template: `
    <h2 class="page-title">Speaker Details</h2>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    @if (speaker(); as s) {
      <div class="panel">
        <h4>{{ s.speakerName }}</h4>
        <dl class="row mt-3 mb-0">
          <dt class="col-sm-3">Organisation</dt><dd class="col-sm-9">{{ s.organisation }}</dd>
          <dt class="col-sm-3">Email</dt><dd class="col-sm-9">{{ s.email }}</dd>
          <dt class="col-sm-3">Phone</dt><dd class="col-sm-9">{{ s.phone }}</dd>
          <dt class="col-sm-3">Expertise</dt><dd class="col-sm-9">{{ s.expertise || '-' }}</dd>
        </dl>
        <div class="mt-3">
          <a [routerLink]="['/speakers', s.speakerId, 'edit']" class="btn btn-warning me-2">Edit</a>
          <a routerLink="/speakers" class="btn btn-secondary">Back to list</a>
        </div>
      </div>
    }
  `
})
export class SpeakerDetail {
  speaker = signal<Speaker | null>(null);
  error = signal('');

  constructor() {
    const id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));
    inject(SpeakerService).getById(id).subscribe({
      next: (s) => this.speaker.set(s),
      error: (e) => this.error.set(toApiError(e).message)
    });
  }
}
