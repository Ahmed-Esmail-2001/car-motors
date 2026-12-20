import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CartService } from '../../services/cart-service';
import { OrdersService } from '../../services/orders.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  readonly cart = inject(CartService);
  private orders = inject(OrdersService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  readonly submitting = signal(false);
  readonly confirmed = signal('');
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    city: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{6,20}$/)]],
    details: ['', [Validators.required, Validators.minLength(5)]],
  });
  placeOrder() {
    if (this.form.invalid || this.submitting()) return;
    this.submitting.set(true);
    this.error.set('');
    this.orders.place(this.cart.items(), this.form.getRawValue()).subscribe({
      next: (order) => {
        this.cart.clear();
        this.confirmed.set(order.id);
        this.toast.show('Order placed successfully.');
        this.submitting.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(err.error?.message || 'Unable to place your order.');
        this.submitting.set(false);
      },
    });
  }
}
