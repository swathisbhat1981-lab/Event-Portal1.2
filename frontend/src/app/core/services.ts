import { HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';
import { CrudService } from './crud.service';
import {
  DashboardSummary, EventModel, EventSummary, Registration, RegistrationPayload,
  Session, SessionPayload, Speaker, Venue
} from './models';

@Injectable({ providedIn: 'root' })
export class VenueService extends CrudService<Venue> {
  protected readonly path = 'venues';
}

@Injectable({ providedIn: 'root' })
export class SpeakerService extends CrudService<Speaker> {
  protected readonly path = 'speakers';
}

@Injectable({ providedIn: 'root' })
export class EventService extends CrudService<EventModel> {
  protected readonly path = 'events';

  getSummary(id: number): Observable<EventSummary> {
    return this.http.get<EventSummary>(this.url(`/${id}/summary`));
  }
}

@Injectable({ providedIn: 'root' })
export class SessionService extends CrudService<Session, SessionPayload> {
  protected readonly path = 'sessions';

  getByEvent(eventId: number): Observable<Session[]> {
    return this.http.get<Session[]>(this.url(), { params: new HttpParams().set('eventId', eventId) });
  }
}

@Injectable({ providedIn: 'root' })
export class RegistrationService extends CrudService<Registration, RegistrationPayload> {
  protected readonly path = 'registrations';

  getByEvent(eventId: number): Observable<Registration[]> {
    return this.http.get<Registration[]>(this.url(), { params: new HttpParams().set('eventId', eventId) });
  }

  /** Status-based cancellation (the record is kept, the seat is released). */
  cancel(id: number): Observable<Registration> {
    return this.http.patch<Registration>(this.url(`/${id}/cancel`), {});
  }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  getSummary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${API_BASE}/dashboard`);
  }
}
