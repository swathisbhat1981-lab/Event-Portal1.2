import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary mb-4">
      <div class="container">
        <a class="navbar-brand fw-bold" routerLink="/">Event Portal</a>
        <button class="navbar-toggler" type="button" aria-label="Toggle navigation" (click)="menuOpen.set(!menuOpen())">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="navbar-collapse" [class.collapse]="!menuOpen()" [class.show]="menuOpen()">
          <ul class="navbar-nav ms-auto" (click)="menuOpen.set(false)">
            <li class="nav-item">
              <a class="nav-link" routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Dashboard</a>
            </li>
            <li class="nav-item"><a class="nav-link" routerLink="/events" routerLinkActive="active">Events</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/venues" routerLinkActive="active">Venues</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/speakers" routerLinkActive="active">Speakers</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/sessions" routerLinkActive="active">Timetable</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/registrations" routerLinkActive="active">Registrations</a></li>
          </ul>
        </div>
      </div>
    </nav>
    <main class="container pb-5">
      <router-outlet />
    </main>
  `
})
export class App {
  menuOpen = signal(false);
}
