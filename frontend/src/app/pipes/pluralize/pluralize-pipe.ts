import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'pluralize',
  standalone: true,
})
export class PluralizePipe implements PipeTransform {
  transform(value: number | null | undefined, singular: string, plural: string): string {
    const count = value ?? 0;

    return `${count} ${count === 1 ? singular : plural}`;
  }
}