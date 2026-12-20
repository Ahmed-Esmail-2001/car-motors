import { computed, Injectable, signal } from '@angular/core';
import { Car } from '../models/cars';
import { CartItem } from '../models/app';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly key = 'carmotors:cart';
  readonly items = signal<CartItem[]>(this.read());
  readonly count = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() =>
    this.items().reduce((sum, item) => sum + item.price * item.quantity, 0),
  );

  add(car: Car, quantity = 1): boolean {
    if (car.stock === 0) return false;
    const existing = this.items().find((item) => item.carId === car.id);
    const nextQuantity = Math.min(car.stock, (existing?.quantity || 0) + quantity);
    const item: CartItem = {
      carId: car.id,
      name: car.name,
      price: car.price,
      imgUrl: car.imgUrl,
      quantity: nextQuantity,
      stock: car.stock,
    };
    this.items.set(
      existing
        ? this.items().map((current) => (current.carId === car.id ? item : current))
        : [...this.items(), item],
    );
    this.save();
    return true;
  }

  setQuantity(carId: string, quantity: number): void {
    this.items.set(
      this.items().map((item) =>
        item.carId === carId
          ? { ...item, quantity: Math.max(1, Math.min(item.stock, quantity)) }
          : item,
      ),
    );
    this.save();
  }

  remove(carId: string): void {
    this.items.set(this.items().filter((item) => item.carId !== carId));
    this.save();
  }

  clear(): void {
    this.items.set([]);
    this.save();
  }

  private read(): CartItem[] {
    try {
      return JSON.parse(localStorage.getItem(this.key) || '[]') as CartItem[];
    } catch {
      return [];
    }
  }

  private save(): void {
    localStorage.setItem(this.key, JSON.stringify(this.items()));
  }
}
