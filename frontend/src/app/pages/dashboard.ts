import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../core/services';
import { DashboardSummary } from '../core/models';
import { toApiError } from '../core/error.util';
import { StatusBadge } from '../shared/status-badge';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe, StatusBadge],
  template: `
    <h2 class="page-title">Event Dashboard</h2>

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    @if (loading()) {
      <div class="text-muted">Loading...</div>
    }

    @if (data(); as d) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-lg-2">
          <div class="card stat-card p-3 text-center">
            <div class="stat-number text-primary">{{ d.events }}</div>
            <div>Events</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-lg-2">
          <div class="card stat-card p-3 text-center">
            <div class="stat-number text-success">{{ d.venues }}</div>
            <div>Venues</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-lg-2">
          <div class="card stat-card p-3 text-center">
            <div class="stat-number text-info">{{ d.speakers }}</div>
            <div>Speakers</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-lg-2">
          <div class="card stat-card p-3 text-center">
            <div class="stat-number text-warning">{{ d.sessions }}</div>
            <div>Sessions</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-lg-2">
          <div class="card stat-card p-3 text-center">
            <div class="stat-number text-success">{{ d.activeRegistrations }}</div>
            <div>Active registrations</div>
          </div>
        </div>
        <div class="col-6 col-md-4 col-lg-2">
          <div class="card stat-card p-3 text-center">
            <div class="stat-number text-danger">{{ d.cancelledRegistrations }}</div>
            <div>Cancelled</div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h5 class="mb-0">Upcoming events</h5>
          <a routerLink="/events/new" class="btn btn-primary btn-sm">+ New Event</a>
        </div>
        <div class="table-responsive">
          <table class="table table-striped align-middle mb-0">
            <thead>
              <tr>
                <th>Event</th><th>Type</th><th>Dates</th><th>Status</th><th style="min-width: 180px">Registrations</th>
              </tr>
            </thead>
            <tbody>
              @for (e of d.upcomingEvents; track e.eventId) {
                <tr>
                  <td><a [routerLink]="['/events', e.eventId]">{{ e.eventName }}</a></td>
                  <td>{{ e.eventType }}</td>
                  <td>{{ e.startDate | date: 'dd MMM yyyy' }} - {{ e.endDate | date: 'dd MMM yyyy' }}</td>
                  <td><app-status-badge [status]="e.eventStatus" /></td>
                  <td>
                    <div class="small">{{ e.activeRegistrations }} / {{ e.totalCapacity }} seats</div>
                    <div class="progress" style="height: 8px">
                      <div class="progress-bar" [style.width.%]="percent(e.activeRegistrations, e.totalCapacity)"></div>
                    </div>
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="text-center text-muted">No upcoming events</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `
})
export class Dashboard {
  private readonly api = inject(DashboardService);
  data = signal<DashboardSummary | null>(null);
  loading = signal(true);
  error = signal('');

  constructor() {
    this.api.getSummary().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: (e) => { this.error.set(toApiError(e).message); this.loading.set(false); }
    });
  }

  percent(used: number, total: number): number {
    return total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
  }
}
