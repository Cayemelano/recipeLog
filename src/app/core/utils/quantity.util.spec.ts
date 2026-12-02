import { formatIngredient, formatQuantity, roundQuantity } from './quantity.util';

describe('quantity utils', () => {
  it('formats common kitchen fractions', () => {
    expect(formatQuantity(0.5)).toBe('½');
    expect(formatQuantity(1.25)).toBe('1¼');
    expect(formatQuantity(3)).toBe('3');
  });

  it('rounds grams to multiples of 5', () => {
    expect(roundQuantity(333.3, 'g')).toBe(335);
    expect(roundQuantity(1.6)).toBe(1.5);
    expect(roundQuantity(7 / 6)).toBe(1);
    expect(roundQuantity(7 / 6, 'kg')).toBe(1.25);
    expect(roundQuantity(0.25 * 0.5)).toBe(0.25);
  });

  it('scales and pluralizes ingredients', () => {
    expect(formatIngredient({ quantity: 1, name: 'huevo', plural: 'huevos' }, 2)).toBe('2 huevos');
    expect(formatIngredient({ quantity: 1, unit: 'diente', name: 'ajo' }, 3)).toBe('3 dientes de ajo');
    expect(formatIngredient({ quantity: 250, unit: 'g', name: 'tomate' }, 0.5)).toBe('125 g de tomate');
    expect(formatIngredient({ name: 'Sal' }, 4)).toBe('Sal');
  });
});
