import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'showMore',
})
export class ShowMorePipe implements PipeTransform {
  transform(value: string, words = 24): string {
    if (!value) return '';
    const parts = value.trim().split(/\s+/);
    return parts.length > words ? `${parts.slice(0, words).join(' ')}...` : value;
  }
}
