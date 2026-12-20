import { computed, Injectable, signal } from '@angular/core';
import { Car } from '../models/cars';

@Injectable({
  providedIn: 'root',
})
export class WishlistService {
  private readonly key = 'carmotors:wishlist';
  readonly ids = signal<string[]>(this.read());
  readonly count = computed(() => this.ids().length);

  toggle(car: Car): boolean {
    const exists = this.ids().includes(car.id);
    const next = exists ? this.ids().filter((id) => id !== car.id) : [...this.ids(), car.id];
    this.save(next);
    return !exists;
  }

  has(id: string): boolean {
    return this.ids().includes(id);
  }

  remove(id: string): void {
    this.save(this.ids().filter((item) => item !== id));
  }

  private save(next: string[]): void {
    this.ids.set(next);
    localStorage.setItem(this.key, JSON.stringify(next));
  }

  private read(): string[] {
    try {
      return JSON.parse(localStorage.getItem(this.key) || '[]') as string[];
    } catch {
      return [];
    }
  }
}
