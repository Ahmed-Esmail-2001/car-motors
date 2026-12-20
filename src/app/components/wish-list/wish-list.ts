import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WishlistService } from '../../services/wishlist-service';
import { CarsService } from '../../services/cars-service';
import { CarCardComponent } from '../shared/car-card';

@Component({
  selector: 'app-wish-list',
  standalone: true,
  imports: [RouterLink, CarCardComponent],
  templateUrl: './wish-list.html',
  styleUrl: './wish-list.css',
})
export class WishList {
  readonly wishlist = inject(WishlistService);
  readonly carsService = inject(CarsService);
  ngOnInit(): void {
    this.carsService.load();
  }
}
