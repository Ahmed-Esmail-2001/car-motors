import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged } from 'rxjs';
import { CarCardComponent } from '../shared/car-card';
import { CarsService } from '../../services/cars-service';
import { BrandsService } from '../../services/brands-service';

@Component({
  selector: 'app-cars',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, CarCardComponent],
  templateUrl: './cars.html',
  styleUrl: './cars.css',
})
export class Cars {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly carsService = inject(CarsService);
  readonly brandsService = inject(BrandsService);
  readonly search = signal('');
  readonly brand = signal('');
  readonly category = signal('');
  readonly priceLimit = computed(() => {
    const highest = Math.max(0, ...this.carsService.cars().map((car) => car.price));
    return highest > 0 ? Math.ceil(highest / 1000) * 1000 : 100000;
  });
  readonly maxPrice = signal(100000);
  readonly inStock = signal(false);
  readonly sort = signal('rating');
  readonly page = signal(1);
  private readonly searchSubject = new Subject<string>();
  constructor() {
    effect(() => {
      if (!this.route.snapshot.queryParamMap.has('maxPrice')) {
        this.maxPrice.set(this.priceLimit());
      }
    });
  }
  readonly filtered = computed(() => {
    let items = this.carsService
      .cars()
      .filter(
        (car) =>
          (!this.search() ||
            `${car.name} ${car.brand}`.toLowerCase().includes(this.search().toLowerCase())) &&
          (!this.brand() || car.brand === this.brand()) &&
          (!this.category() || car.category === this.category()) &&
          car.price <= this.maxPrice() &&
          (!this.inStock() || car.stock > 0),
      );
    items = [...items];
    if (this.sort() === 'priceAsc') items.sort((a, b) => a.price - b.price);
    if (this.sort() === 'priceDesc') items.sort((a, b) => b.price - a.price);
    if (this.sort() === 'rating') items.sort((a, b) => b.rating - a.rating);
    if (this.sort() === 'newest') items.sort((a, b) => b.year - a.year);
    return items;
  });
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / 12)));
  readonly paged = computed(() => this.filtered().slice((this.page() - 1) * 12, this.page() * 12));

  ngOnInit(): void {
    this.carsService.load();
    this.brandsService.load();
    this.brandsService.loadCategories();
    this.route.queryParamMap.subscribe((params) => {
      this.search.set(params.get('search') || '');
      this.brand.set(params.get('brand') || '');
      this.category.set(params.get('category') || '');
      this.maxPrice.set(Number(params.get('maxPrice') || this.priceLimit()));
      this.inStock.set(params.get('inStock') === 'true');
      this.sort.set(params.get('sort') || 'rating');
      this.page.set(Number(params.get('page') || 1));
    });
    this.searchSubject.pipe(debounceTime(350), distinctUntilChanged()).subscribe((value) => {
      this.search.set(value);
      this.page.set(1);
      this.syncUrl();
    });
  }

  setSearch(value: string): void {
    this.searchSubject.next(value);
  }
  onSearchInput(event: Event): void {
    this.setSearch((event.target as HTMLInputElement).value);
  }
  onSelectChange(field: 'brand' | 'category' | 'sort', event: Event): void {
    this.setValue(field, (event.target as HTMLSelectElement).value);
  }
  onRangeChange(event: Event): void {
    this.setValue('maxPrice', (event.target as HTMLInputElement).value);
  }
  onStockChange(event: Event): void {
    this.setValue('inStock', (event.target as HTMLInputElement).checked);
  }
  setValue(
    field: 'brand' | 'category' | 'sort' | 'inStock' | 'maxPrice',
    value: string | number | boolean,
  ): void {
    if (field === 'brand') this.brand.set(String(value));
    if (field === 'category') this.category.set(String(value));
    if (field === 'sort') this.sort.set(String(value));
    if (field === 'inStock') this.inStock.set(Boolean(value));
    if (field === 'maxPrice') this.maxPrice.set(Number(value));
    this.page.set(1);
    this.syncUrl();
  }
  goPage(page: number): void {
    this.page.set(page);
    this.syncUrl();
  }
  reset(): void {
    this.search.set('');
    this.brand.set('');
    this.category.set('');
    this.maxPrice.set(this.priceLimit());
    this.inStock.set(false);
    this.sort.set('rating');
    this.page.set(1);
    void this.router.navigate(['/cars']);
  }
  private syncUrl(): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: this.search() || null,
        brand: this.brand() || null,
        category: this.category() || null,
        maxPrice: this.maxPrice(),
        inStock: this.inStock() || null,
        sort: this.sort(),
        page: this.page() > 1 ? this.page() : null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
