import { Component, input, output } from '@angular/core';

/** Reusable confirmation dialog (used before every delete / cancel). */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (open()) {
      <div class="modal d-block" tabindex="-1" style="background: rgba(0, 0, 0, 0.5)">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ title() }}</h5>
            </div>
            <div class="modal-body">{{ message() }}</div>
            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" (click)="cancelled.emit()">No, keep it</button>
              <button type="button" class="btn btn-danger" (click)="confirmed.emit()">{{ confirmText() }}</button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialog {
  open = input(false);
  title = input('Please confirm');
  message = input('Are you sure?');
  confirmText = input('Yes, delete');
  confirmed = output<void>();
  cancelled = output<void>();
}
