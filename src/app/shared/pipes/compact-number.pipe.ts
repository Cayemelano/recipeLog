import { Pipe, PipeTransform } from '@angular/core';

const formatter = new Intl.NumberFormat('es-ES', { notation: 'compact', maximumFractionDigits: 1 });

@Pipe({ name: 'compactNumber' })
export class CompactNumberPipe implements PipeTransform {
  transform(value: number): string {
    return formatter.format(value);
  }
}
