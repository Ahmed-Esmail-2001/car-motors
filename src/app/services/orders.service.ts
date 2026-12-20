import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { environment } from '../../environments/environment';
import { CartItem, Order, ShippingAddress } from '../models/app';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly http = inject(HttpClient);
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.http
      .get<Order[]>(`${environment.apiUrl}/orders`)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (items) => this.orders.set(items),
        error: (err: HttpErrorResponse) =>
          this.error.set(err.error?.message || 'Unable to load orders.'),
      });
  }

  place(items: CartItem[], shipping: ShippingAddress) {
    return this.http.post<Order>(`${environment.apiUrl}/orders`, { items, shipping });
  }
}
