import { Ingredient } from '../models/recipe-video.model';

const UNIT_PLURALS: Record<string, string> = {
  cda: 'cdas',
  cdta: 'cdtas',
  diente: 'dientes',
  loncha: 'lonchas',
  rebanada: 'rebanadas',
  manojo: 'manojos',
  rama: 'ramas',
  hoja: 'hojas',
  lata: 'latas',
};

const FRACTIONS: [number, string][] = [
  [0.25, '¼'],
  [0.5, '½'],
  [0.75, '¾'],
];

/** Redondea a valores que tengan sentido en cocina según la unidad. */
export function roundQuantity(value: number, unit?: string): number {
  if ((unit === 'g' || unit === 'ml') && value >= 20) return Math.round(value / 5) * 5;
  if (value >= 10) return Math.round(value);
  // Piezas (sin unidad): a partir de una, medias unidades (no "1¼ cebollas").
  if (!unit && value >= 1) return Math.round(value * 2) / 2;
  return Math.max(0.25, Math.round(value * 4) / 4);
}

export function formatQuantity(value: number): string {
  const whole = Math.floor(value);
  const rest = +(value - whole).toFixed(2);
  const fraction = FRACTIONS.find(([v]) => v === rest)?.[1];
  if (rest === 0) return String(whole);
  if (fraction) return whole > 0 ? `${whole}${fraction}` : fraction;
  return value.toLocaleString('es-ES', { maximumFractionDigits: 1 });
}

/** Texto de un ingrediente escalado a `factor` veces las raciones base. */
export function formatIngredient(ingredient: Ingredient, factor = 1): string {
  if (ingredient.quantity === undefined) return ingredient.name;

  const value = roundQuantity(ingredient.quantity * factor, ingredient.unit);
  const amount = formatQuantity(value);
  const many = value > 1;

  if (ingredient.unit) {
    const unit = many ? (UNIT_PLURALS[ingredient.unit] ?? ingredient.unit) : ingredient.unit;
    return `${amount} ${unit} de ${ingredient.name}`;
  }
  return `${amount} ${many && ingredient.plural ? ingredient.plural : ingredient.name}`;
}
