import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { CarsService } from '../../services/cars-service';
import { BrandsService } from '../../services/brands-service';
import { OrdersService } from '../../services/orders.service';
import { ToastService } from '../../services/toast.service';
import { Car } from '../../models/cars';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard {
  readonly currentYear = new Date().getFullYear();
  readonly carsService = inject(CarsService);
  readonly brandsService = inject(BrandsService);
  readonly orders = inject(OrdersService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  readonly search = signal('');
  readonly editorOpen = signal(false);
  readonly confirmId = signal<string | null>(null);
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly units = computed(() => this.carsService.cars().reduce((sum, car) => sum + car.stock, 0));
  readonly inventory = computed(() =>
    this.carsService.cars().reduce((sum, car) => sum + car.stock * car.price, 0),
  );
  readonly filtered = computed(() =>
    this.carsService
      .cars()
      .filter((car) =>
        `${car.name} ${car.brand}`.toLowerCase().includes(this.search().toLowerCase()),
      ),
  );
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0), Validators.pattern(/^[0-9]+$/)]],
    year: [
      this.currentYear,
      [Validators.required, Validators.min(1990), Validators.max(this.currentYear + 1)],
    ],
    rating: [0, [Validators.required, Validators.min(0), Validators.max(5)]],
    brand: ['', [Validators.required]],
    category: ['', [Validators.required]],
    imgUrl: ['', [Validators.required]],
    description: ['', [Validators.required]],
  });
  ngOnInit() {
    this.carsService.load();
    this.brandsService.load();
    this.brandsService.loadCategories();
    this.orders.load();
  }
  openAdd() {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      price: 0,
      stock: 0,
      year: this.currentYear,
      rating: 0,
      brand: '',
      category: '',
      imgUrl: 'images/cars/',
      description: '',
    });
    this.editorOpen.set(true);
  }
  openEdit(car: Car) {
    this.editingId.set(car.id);
    this.form.reset({
      name: car.name,
      price: car.price,
      stock: car.stock,
      year: car.year,
      rating: car.rating,
      brand: car.brand,
      category: car.category,
      imgUrl: car.imgUrl,
      description: car.description,
    });
    this.editorOpen.set(true);
  }
  closeEditor() {
    this.editorOpen.set(false);
  }
  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }
  save() {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const value = this.form.getRawValue();
    const result = this.editingId()
      ? this.carsService.update(this.editingId()!, value)
      : this.carsService.create(value);
    result.subscribe({
      next: () => {
        this.saving.set(false);
        this.editorOpen.set(false);
        this.carsService.load();
        this.toast.show(this.editingId() ? 'Car updated.' : 'Car added.');
      },
      error: (err: HttpErrorResponse) => {
        this.saving.set(false);
        this.toast.show(err.error?.message || 'Unable to save car.', 'error');
      },
    });
  }
  askDelete(id: string) {
    this.confirmId.set(id);
  }
  deleteCar() {
    const id = this.confirmId();
    if (!id) return;
    this.carsService.remove(id).subscribe({
      next: () => {
        this.confirmId.set(null);
        this.carsService.load();
        this.toast.show('Car deleted.');
      },
      error: (err: HttpErrorResponse) =>
        this.toast.show(err.error?.message || 'Unable to delete car.', 'error'),
    });
  }
}
