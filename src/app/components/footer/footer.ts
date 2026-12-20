import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly year = new Date().getFullYear();
  reset(): void {
    localStorage.removeItem('carmotors:db:v1');
    localStorage.removeItem('carmotors:cart');
    localStorage.removeItem('carmotors:wishlist');
    localStorage.removeItem('carmotors:session');
    window.location.reload();
  }
}
