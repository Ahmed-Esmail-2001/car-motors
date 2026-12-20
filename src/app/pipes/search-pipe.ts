import { Pipe, PipeTransform } from '@angular/core';
import { Car } from '../models/cars';

@Pipe({
  name: 'search',
})
export class SearchPipe implements PipeTransform {
  transform(cars: Car[], term: string): Car[] {
    const value = term.trim().toLowerCase();
    if (!value) return cars;
    return cars.filter((car) => `${car.name} ${car.brand}`.toLowerCase().includes(value));
  }
}
