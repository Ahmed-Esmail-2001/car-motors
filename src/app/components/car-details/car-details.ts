import { Component, effect, inject, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { Car } from '../../models/cars';
import { CarsService } from '../../services/cars-service';
import { CartService } from '../../services/cart-service';
import { WishlistService } from '../../services/wishlist-service';
import { ToastService } from '../../services/toast.service';
import { CarCardComponent } from '../shared/car-card';

@Component({
  selector: 'app-car-details',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, CarCardComponent],
  templateUrl: './car-details.html',
  styleUrl: './car-details.css',
})
export class CarDetails {
  readonly id = input.required<string>();
  readonly car = signal<Car | null>(null);
  readonly related = signal<Car[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly quantity = signal(1);
  private readonly carsService = inject(CarsService);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly toast = inject(ToastService);
  constructor() {
    effect(() => {
      const id = this.id();
      this.load(id);
    });
  }
  private load(id: string): void {
    this.loading.set(true);
    this.error.set('');
    this.carsService.getById(id).subscribe({
      next: (car) => {
        this.car.set(car);
        this.quantity.set(1);
        this.loading.set(false);
        if (!this.carsService.cars().length) this.carsService.load();
        this.related.set(
          this.carsService
            .cars()
            .filter((item) => item.category === car.category && item.id !== car.id)
            .slice(0, 4),
        );
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(
          err.status === 404 ? 'This car could not be found.' : 'Unable to load car details.',
        );
      },
    });
  }
  setQuantity(value: number): void {
    const stock = this.car()?.stock || 0;
    this.quantity.set(Math.max(1, Math.min(stock, value)));
  }
  add(): void {
    const car = this.car();
    if (car && this.cart.add(car, this.quantity())) {
      this.toast.show(`${car.name} added to cart.`);
    }
  }
  toggleWishlist(): void {
    const car = this.car();
    if (car) {
      this.toast.show(this.wishlist.toggle(car) ? 'Added to wishlist.' : 'Removed from wishlist.');
    }
  }
}
