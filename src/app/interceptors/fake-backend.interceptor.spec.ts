import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { fakeBackendInterceptor } from './fake-backend.interceptor';
import { CartItem, AuthResponse } from '../models/app';

describe('fakeBackendInterceptor order stock check', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      'carmotors:db:v1',
      JSON.stringify({
        cars: [
          {
            id: 'tesla-model-y',
            name: 'Tesla Model Y',
            price: 44990,
            imgUrl: 'images/cars/tesla-model-y.jpg',
            stock: 1,
            rating: 4.7,
            brand: 'Tesla',
            category: 'electric',
            year: 2023,
            description: 'Test car description.',
          },
        ],
        brands: [],
        categories: [],
        users: [
          {
            id: 'user-jane',
            username: 'jane_doe',
            email: 'jane@example.com',
            password: 'password456',
            phone: '01012345678',
            role: 'customer',
          },
        ],
        orders: [],
      }),
    );
    const session: AuthResponse = {
      token: `mock.${btoa(JSON.stringify({ id: 'user-jane', role: 'customer' }))}.signature`,
      user: {
        id: 'user-jane',
        username: 'jane_doe',
        email: 'jane@example.com',
        phone: '01012345678',
        role: 'customer',
      },
    };
    localStorage.setItem('carmotors:session', JSON.stringify(session));
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([fakeBackendInterceptor]))],
    });
  });

  it('returns 409 when requested quantity exceeds stock', fakeAsync(() => {
    let status = 0;
    const http = TestBed.inject(HttpClient);
    const items: CartItem[] = [
      {
        carId: 'tesla-model-y',
        name: 'Tesla Model Y',
        price: 44990,
        imgUrl: 'images/cars/tesla-model-y.jpg',
        quantity: 2,
        stock: 1,
      },
    ];
    const token = `mock.${btoa(JSON.stringify({ id: 'user-jane', role: 'customer' }))}.signature`;
    http
      .post(
        '/api/orders',
        {
          items,
          shipping: { city: 'Cairo', phone: '01012345678', details: 'Test address' },
        },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      .subscribe({ error: (error: { status: number }) => (status = error.status) });
    tick(700);
    expect(status).toBe(409);
  }));
});
