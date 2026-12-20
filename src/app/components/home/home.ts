import { Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CarCardComponent } from '../shared/car-card';
import { CarsService } from '../../services/cars-service';
import { BrandsService } from '../../services/brands-service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CarCardComponent],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  readonly carsService = inject(CarsService);
  readonly brandsService = inject(BrandsService);
  readonly featured = computed(() =>
    [...this.carsService.cars()].sort((a, b) => b.rating - a.rating).slice(0, 4),
  );
  ngOnInit(): void {
    this.carsService.load();
    this.brandsService.load();
    this.brandsService.loadCategories();
  }
}
