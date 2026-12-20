import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Car } from '../../models/cars';
import { CartService } from '../../services/cart-service';
import { WishlistService } from '../../services/wishlist-service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-car-card',
  standalone: true,
  imports: [RouterLink, CurrencyPipe],
  template: `
    <article class="card car-card h-100">
      <a [routerLink]="['/cars', car().id]" [attr.aria-label]="'View ' + car().name">
        <img [src]="car().imgUrl" [alt]="car().name" (error)="fallbackImage($event)" />
      </a>
      @if (car().stock === 0) {
        <span class="stock-badge">Out of stock</span>
      }
      <button
        class="heart-btn"
        type="button"
        (click)="toggleWishlist()"
        [attr.aria-label]="
          (wishlist.has(car().id) ? 'Remove ' : 'Add ') + car().name + ' from wishlist'
        "
      >
        <i
          [class]="wishlist.has(car().id) ? 'fa-solid fa-heart text-danger' : 'fa-regular fa-heart'"
        ></i>
      </button>
      <div class="card-body d-flex flex-column">
        <span class="badge brand-badge mb-2">{{ car().brand }}</span>
        <h2 class="h5">
          <a [routerLink]="['/cars', car().id]">{{ car().name }}</a>
        </h2>
        <div class="rating mb-2"><i class="fa-solid fa-star"></i> {{ car().rating }}</div>
        <p class="price mb-3">{{ car().price | currency: 'USD' : 'symbol' : '1.0-0' }}</p>
        <button
          class="btn btn-danger mt-auto"
          type="button"
          [disabled]="car().stock === 0"
          (click)="addToCart()"
        >
          <i class="fa-solid fa-cart-plus me-2"></i
          >{{ car().stock === 0 ? 'Out of stock' : 'Add to cart' }}
        </button>
      </div>
    </article>
  `,
  styleUrl: './car-card.css',
})
export class CarCardComponent {
  readonly car = input.required<Car>();
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly toast = inject(ToastService);

  addToCart(): void {
    if (this.cart.add(this.car())) {
      this.toast.show(`${this.car().name} added to cart.`);
    }
  }

  toggleWishlist(): void {
    const added = this.wishlist.toggle(this.car());
    this.toast.show(`${this.car().name} ${added ? 'added to' : 'removed from'} wishlist.`);
  }

  fallbackImage(event: Event): void {
    const image = event.target as HTMLImageElement;
    image.src =
      'data:image/svg+xml;charset=UTF-8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><rect width="100%" height="100%" fill="#171717"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#e62e2e" font-family="Arial" font-size="28">Car image unavailable</text></svg>',
      );
  }
}
