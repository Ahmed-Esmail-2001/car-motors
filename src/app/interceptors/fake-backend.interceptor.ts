import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, switchMap, timer } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, Order, User } from '../models/app';
import { Car } from '../models/cars';

interface Database {
  cars: Car[];
  brands: unknown[];
  categories: unknown[];
  users: User[];
  orders: Order[];
}

const DB_KEY = 'carmotors:db:v1';

function error(status: number, message: string): HttpErrorResponse {
  return new HttpErrorResponse({ status, statusText: 'Mock API Error', error: { message } });
}

function readDb(): Database {
  try {
    const saved = localStorage.getItem(DB_KEY);
    if (saved) {
      return JSON.parse(saved) as Database;
    }
  } catch {
    localStorage.removeItem(DB_KEY);
  }
  throw new Error('database_not_loaded');
}

function writeDb(db: Database): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function publicUser(user: User): Omit<User, 'password'> {
  const { password: _password, ...publicFields } = user;
  return publicFields;
}

function encodeToken(user: User): string {
  return `mock.${btoa(JSON.stringify({ id: user.id, role: user.role }))}.signature`;
}

function getBearerUser(
  req: import('@angular/common/http').HttpRequest<unknown>,
  db: Database,
): User | null {
  const authorization = req.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) return null;
  const token = authorization.substring(7);
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(atob(parts[1])) as { id: string; role: 'admin' | 'customer' };
    return db.users.find((user) => user.id === payload.id && user.role === payload.role) || null;
  } catch {
    return null;
  }
}

export const fakeBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.useMockBackend || !req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }

  const initialize = async (): Promise<Database> => {
    const saved = localStorage.getItem(DB_KEY);
    if (saved) {
      return readDb();
    }
    const response = await fetch('/db.json');
    if (!response.ok) throw new Error('Could not load demo data');
    const db = (await response.json()) as Database;
    writeDb(db);
    return db;
  };

  return timer(300 + Math.floor(Math.random() * 301)).pipe(
    switchMap(() => initialize()),
    switchMap((db) => {
      const path = req.url.substring(environment.apiUrl.length).replace(/\/+$/, '') || '/';
      const method = req.method;
      let response: unknown;

      if (method === 'GET' && path === '/cars') response = db.cars;
      else if (method === 'GET' && path.startsWith('/cars/')) {
        const car = db.cars.find((item) => item.id === path.split('/')[2]);
        if (!car) throw error(404, 'Car not found.');
        response = car;
      } else if (method === 'GET' && path === '/brands') response = db.brands;
      else if (method === 'GET' && path === '/categories') response = db.categories;
      else if (method === 'POST' && path === '/auth/login') {
        const body = req.body as { email?: string; username?: string; password: string };
        const login = (body.email || body.username || '').toLowerCase();
        const user = db.users.find(
          (item) =>
            (item.email.toLowerCase() === login || item.username.toLowerCase() === login) &&
            item.password === body.password,
        );
        if (!user) throw error(401, 'Incorrect email/username or password.');
        response = { token: encodeToken(user), user: publicUser(user) } as AuthResponse;
      } else if (method === 'POST' && path === '/auth/register') {
        const body = req.body as Omit<User, 'id' | 'role'>;
        if (db.users.some((item) => item.email.toLowerCase() === body.email.toLowerCase())) {
          throw error(409, 'An account already exists with this email.');
        }
        if (db.users.some((item) => item.username.toLowerCase() === body.username.toLowerCase())) {
          throw error(409, 'This username is already taken.');
        }
        const user: User = { ...body, id: `user-${Date.now()}`, role: 'customer' };
        db.users.push(user);
        writeDb(db);
        response = { token: encodeToken(user), user: publicUser(user) } as AuthResponse;
      } else if (path.startsWith('/orders')) {
        const user = getBearerUser(req, db);
        if (!user) throw error(401, 'Please log in to continue.');
        if (method === 'GET') {
          response = db.orders.filter((order) => order.userId === user.id);
        } else if (method === 'POST') {
          const body = req.body as { items: Order['items']; shipping: Order['shipping'] };
          const verifiedItems: Order['items'] = [];
          for (const item of body.items) {
            const car = db.cars.find((candidate) => candidate.id === item.carId);
            if (!car) throw error(404, `${item.name} was not found.`);
            if (item.quantity > car.stock) {
              throw error(409, `Only ${car.stock} units of ${car.name} are available.`);
            }
            verifiedItems.push({
              ...item,
              name: car.name,
              price: car.price,
              imgUrl: car.imgUrl,
              stock: car.stock,
            });
            car.stock -= item.quantity;
          }
          const order: Order = {
            id: `ORD-${Date.now()}`,
            userId: user.id,
            items: verifiedItems,
            total: verifiedItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
            shipping: body.shipping,
            createdAt: new Date().toISOString(),
            status: 'confirmed',
          };
          db.orders.push(order);
          writeDb(db);
          response = order;
        } else {
          throw error(400, 'Unsupported orders request.');
        }
      } else if (['POST', 'PUT', 'DELETE'].includes(method) && path.startsWith('/cars')) {
        const user = getBearerUser(req, db);
        if (!user) throw error(401, 'Please log in to continue.');
        if (user.role !== 'admin') throw error(403, 'Administrator access is required.');
        if (method === 'POST') {
          const car = req.body as Omit<Car, 'id'>;
          const created: Car = { ...car, id: `car-${Date.now()}` };
          db.cars.push(created);
          writeDb(db);
          response = created;
        } else {
          const id = path.split('/')[2];
          const index = db.cars.findIndex((car) => car.id === id);
          if (index < 0) throw error(404, 'Car not found.');
          if (method === 'PUT') {
            db.cars[index] = { ...db.cars[index], ...(req.body as Partial<Car>) };
            writeDb(db);
            response = db.cars[index];
          } else {
            db.cars.splice(index, 1);
            writeDb(db);
            response = { success: true };
          }
        }
      } else {
        throw error(404, 'Mock API endpoint not found.');
      }

      return of(new HttpResponse({ status: 200, body: response }));
    }),
  );
};
