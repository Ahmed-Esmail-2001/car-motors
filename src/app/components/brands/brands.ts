import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BrandsService } from '../../services/brands-service';

@Component({
  selector: 'app-brands',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './brands.html',
  styleUrl: './brands.css',
})
export class Brands {
  readonly brandsService = inject(BrandsService);
  ngOnInit(): void {
    this.brandsService.load();
  }
}
