import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Car } from '../models/cars';
import { finalize } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CarsService {
  private readonly http = inject(HttpClient);
  readonly cars = signal<Car[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.http
      .get<Car[]>(`${environment.apiUrl}/cars`)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (cars) => this.cars.set(cars),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Unable to load cars.'),
      });
  }

  getById(id: string) {
    return this.http.get<Car>(`${environment.apiUrl}/cars/${encodeURIComponent(id)}`);
  }

  create(car: Omit<Car, 'id'>) {
    return this.http.post<Car>(`${environment.apiUrl}/cars`, car);
  }

  update(id: string, car: Partial<Car>) {
    return this.http.put<Car>(`${environment.apiUrl}/cars/${encodeURIComponent(id)}`, car);
  }

  remove(id: string) {
    return this.http.delete<{ success: boolean }>(
      `${environment.apiUrl}/cars/${encodeURIComponent(id)}`,
    );
  }
}
