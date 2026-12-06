import { Routes } from '@angular/router';
import { Dashboard } from './pages/dashboard';
import { VenueList } from './pages/venue-list';
import { VenueForm } from './pages/venue-form';
import { VenueDetail } from './pages/venue-detail';
import { SpeakerList } from './pages/speaker-list';
import { SpeakerForm } from './pages/speaker-form';
import { SpeakerDetail } from './pages/speaker-detail';
import { EventList } from './pages/event-list';
import { EventForm } from './pages/event-form';
import { EventDetail } from './pages/event-detail';
import { SessionTimetable } from './pages/session-timetable';
import { SessionForm } from './pages/session-form';
import { RegistrationList } from './pages/registration-list';
import { RegistrationForm } from './pages/registration-form';

export const routes: Routes = [
  { path: '', component: Dashboard, title: 'Dashboard' },

  { path: 'venues', component: VenueList, title: 'Venues' },
  { path: 'venues/new', component: VenueForm, title: 'Add Venue' },
  { path: 'venues/:id', component: VenueDetail, title: 'Venue Details' },
  { path: 'venues/:id/edit', component: VenueForm, title: 'Edit Venue' },

  { path: 'speakers', component: SpeakerList, title: 'Speakers' },
  { path: 'speakers/new', component: SpeakerForm, title: 'Add Speaker' },
  { path: 'speakers/:id', component: SpeakerDetail, title: 'Speaker Details' },
  { path: 'speakers/:id/edit', component: SpeakerForm, title: 'Edit Speaker' },

  { path: 'events', component: EventList, title: 'Events' },
  { path: 'events/new', component: EventForm, title: 'Add Event' },
  { path: 'events/:id', component: EventDetail, title: 'Event Details' },
  { path: 'events/:id/edit', component: EventForm, title: 'Edit Event' },

  { path: 'sessions', component: SessionTimetable, title: 'Session Timetable' },
  { path: 'sessions/new', component: SessionForm, title: 'Schedule Session' },
  { path: 'sessions/:id/edit', component: SessionForm, title: 'Edit Session' },

  { path: 'registrations', component: RegistrationList, title: 'Registrations' },
  { path: 'registrations/new', component: RegistrationForm, title: 'Register Attendee' },
  { path: 'registrations/:id/edit', component: RegistrationForm, title: 'Edit Registration' },

  { path: '**', redirectTo: '' }
];
