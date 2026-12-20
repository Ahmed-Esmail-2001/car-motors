import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { Brand, Category } from '../models/brands';
import { finalize } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BrandsService {
  private readonly http = inject(HttpClient);
  readonly brands = signal<Brand[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  load(): void {
    this.loading.set(true);
    this.http
      .get<Brand[]>(`${environment.apiUrl}/brands`)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (items) => this.brands.set(items),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Unable to load brands.'),
      });
  }

  loadCategories(): void {
    this.http.get<Category[]>(`${environment.apiUrl}/categories`).subscribe({
      next: (items) => this.categories.set(items),
    });
  }
}
