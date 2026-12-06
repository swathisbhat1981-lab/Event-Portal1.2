import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl } from '@angular/forms';

export interface ApiError {
  message: string;
  fieldErrors: Record<string, string>;
}

/** Converts any HTTP failure into a friendly message (and per-field messages from the backend). */
export function toApiError(err: unknown): ApiError {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return {
        message: 'Cannot reach the server. Make sure the Spring Boot backend is running on port 8080.',
        fieldErrors: {}
      };
    }
    const body = err.error;
    if (body && typeof body === 'object') {
      return { message: body.message ?? `Request failed (${err.status})`, fieldErrors: body.fieldErrors ?? {} };
    }
    return { message: `Request failed (${err.status})`, fieldErrors: {} };
  }
  return { message: 'Unexpected error', fieldErrors: {} };
}

/** Message to show under a form field (server message first, then client-side validation). */
export function controlError(ctrl: AbstractControl | null, serverMsg?: string): string {
  if (serverMsg) {
    return serverMsg;
  }
  if (!ctrl || !ctrl.errors || !(ctrl.touched || ctrl.dirty)) {
    return '';
  }
  const e = ctrl.errors;
  if (e['required']) return 'This field is required';
  if (e['email']) return 'Enter a valid email address';
  if (e['maxlength']) return `Maximum ${e['maxlength'].requiredLength} characters allowed`;
  if (e['min']) return `Must be at least ${e['min'].min}`;
  if (e['max']) return `Must be at most ${e['max'].max}`;
  if (e['pattern']) return 'Invalid format (phone: 7 to 15 digits, + - and spaces allowed)';
  if (e['dateOrder']) return e['dateOrder'];
  return 'Invalid value';
}

export const PHONE_PATTERN = /^[0-9+\-\s]{7,15}$/;
