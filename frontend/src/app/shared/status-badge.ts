import { Component, computed, input } from '@angular/core';

/** Coloured status indicator for event and registration statuses. */
@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [class]="'badge ' + color()">{{ status() }}</span>`
})
export class StatusBadge {
  status = input.required<string>();

  color = computed(() => {
    switch (this.status()) {
      case 'ACTIVE':
      case 'OPEN':
      case 'ONGOING':
        return 'text-bg-success';
      case 'PLANNED':
        return 'text-bg-primary';
      case 'COMPLETED':
        return 'text-bg-secondary';
      case 'CANCELLED':
        return 'text-bg-danger';
      default:
        return 'text-bg-light';
    }
  });
}
