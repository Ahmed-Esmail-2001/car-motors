import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./components/home/home').then((c) => c.Home) },
  { path: 'cars', loadComponent: () => import('./components/cars/cars').then((c) => c.Cars) },
  {
    path: 'cars/:id',
    loadComponent: () => import('./components/car-details/car-details').then((c) => c.CarDetails),
  },
  {
    path: 'brands',
    loadComponent: () => import('./components/brands/brands').then((c) => c.Brands),
  },
  {
    path: 'wishlist',
    loadComponent: () => import('./components/wish-list/wish-list').then((c) => c.WishList),
  },
  { path: 'cart', loadComponent: () => import('./components/cart/cart').then((c) => c.Cart) },
  {
    path: 'checkout',
    loadComponent: () => import('./components/checkout/checkout').then((c) => c.Checkout),
    canActivate: [authGuard],
  },
  {
    path: 'orders',
    loadComponent: () => import('./components/orders/orders').then((c) => c.Orders),
    canActivate: [authGuard],
  },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login/login').then((c) => c.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register/register').then((c) => c.Register),
  },
  {
    path: 'admin',
    loadComponent: () =>
      import('./components/admin-dashboard/admin-dashboard').then((c) => c.AdminDashboard),
    canActivate: [adminGuard],
  },
  { path: 'about', loadComponent: () => import('./components/about/about').then((c) => c.About) },
  {
    path: '**',
    loadComponent: () => import('./components/not-found/not-found').then((c) => c.NotFound),
  },
];
