import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart-service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  readonly cart = inject(CartService);
  readonly removing = signal<string | null>(null);
  remove(id: string): void {
    this.removing.set(id);
    window.setTimeout(() => {
      this.cart.remove(id);
      this.removing.set(null);
    }, 400);
  }
}
