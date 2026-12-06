export type EventStatus = 'PLANNED' | 'OPEN' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';
export type RegistrationStatus = 'ACTIVE' | 'CANCELLED';

export const EVENT_STATUSES: EventStatus[] = ['PLANNED', 'OPEN', 'ONGOING', 'COMPLETED', 'CANCELLED'];
export const EVENT_TYPES = ['Conference', 'Workshop', 'Seminar', 'Internal', 'Other'];

export interface Venue {
  venueId?: number;
  venueCode: string;
  venueName: string;
  address: string;
  city: string;
  capacity: number;
  facilities?: string | null;
}

export interface Speaker {
  speakerId?: number;
  speakerName: string;
  organisation: string;
  email: string;
  phone: string;
  expertise?: string | null;
}

export interface EventModel {
  eventId?: number;
  eventCode: string;
  eventName: string;
  eventType: string;
  startDate: string;
  endDate: string;
  description?: string | null;
  eventStatus: EventStatus;
}

/** Session as returned by the API (related records are nested objects). */
export interface Session {
  sessionId?: number;
  event: EventModel;
  venue: Venue;
  speaker: Speaker;
  sessionTitle: string;
  startDateTime: string;
  endDateTime: string;
  sessionCapacity: number;
}

/** Session as sent to the API (related records are referenced by id only). */
export interface SessionPayload {
  sessionTitle: string;
  startDateTime: string;
  endDateTime: string;
  sessionCapacity: number;
  event: { eventId: number };
  venue: { venueId: number };
  speaker: { speakerId: number };
}

export interface Registration {
  registrationId?: number;
  event: EventModel;
  attendeeName: string;
  attendeeEmail: string;
  phone: string;
  registrationDate: string;
  registrationStatus: RegistrationStatus;
}

export interface RegistrationPayload {
  attendeeName: string;
  attendeeEmail: string;
  phone: string;
  registrationDate: string;
  registrationStatus: RegistrationStatus;
  event: { eventId: number };
}

export interface EventSummary {
  eventId: number;
  eventName: string;
  sessionCount: number;
  totalCapacity: number;
  activeRegistrations: number;
  availableSeats: number;
}

export interface UpcomingEvent {
  eventId: number;
  eventName: string;
  eventType: string;
  startDate: string;
  endDate: string;
  eventStatus: EventStatus;
  totalCapacity: number;
  activeRegistrations: number;
}

export interface DashboardSummary {
  venues: number;
  events: number;
  speakers: number;
  sessions: number;
  activeRegistrations: number;
  cancelledRegistrations: number;
  upcomingEvents: UpcomingEvent[];
}
