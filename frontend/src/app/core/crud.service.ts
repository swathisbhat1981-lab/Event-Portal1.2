import { HttpClient } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE } from './api.config';

/**
 * Generic REST service: all HttpClient calls are centralised here.
 * T = record returned by the API, P = payload sent when creating/updating.
 */
export abstract class CrudService<T, P = T> {
  protected readonly http = inject(HttpClient);
  protected abstract readonly path: string;

  protected url(suffix = ''): string {
    return `${API_BASE}/${this.path}${suffix}`;
  }

  getAll(): Observable<T[]> {
    return this.http.get<T[]>(this.url());
  }

  getById(id: number): Observable<T> {
    return this.http.get<T>(this.url(`/${id}`));
  }

  create(body: P): Observable<T> {
    return this.http.post<T>(this.url(), body);
  }

  update(id: number, body: P): Observable<T> {
    return this.http.put<T>(this.url(`/${id}`), body);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(this.url(`/${id}`));
  }
}
