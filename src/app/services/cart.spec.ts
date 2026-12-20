import { TestBed } from '@angular/core/testing';
import { CartService } from './cart-service';
import { Car } from '../models/cars';

describe('CartService', () => {
  let service: CartService;
  const car: Car = {
    id: 'car-1',
    name: 'Test Car',
    price: 25000,
    imgUrl: 'images/cars/test.jpg',
    stock: 2,
    rating: 4.5,
    brand: 'Toyota',
    category: 'economy',
    year: 2024,
    description: 'Test description.',
  };
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(CartService);
  });
  it('limits quantity to stock and computes totals', () => {
    expect(service.add(car, 5)).toBeTrue();
    expect(service.items()[0].quantity).toBe(2);
    expect(service.count()).toBe(2);
    expect(service.subtotal()).toBe(50000);
  });
  it('does not add out-of-stock cars', () => {
    expect(service.add({ ...car, stock: 0 })).toBeFalse();
    expect(service.items()).toEqual([]);
  });
});
