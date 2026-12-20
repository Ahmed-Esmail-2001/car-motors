import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart-service';
import { WishlistService } from '../../services/wishlist-service';

@Component({
  selector: 'app-nav-bar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-bar.html',
  styleUrl: './nav-bar.css',
})
export class NavBar {
  readonly open = signal(false);
  readonly auth = inject(AuthService);
  readonly cart = inject(CartService);
  readonly wishlist = inject(WishlistService);
  private readonly router = inject(Router);
  toggle(): void {
    this.open.set(!this.open());
  }
  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/home']);
  }
}
