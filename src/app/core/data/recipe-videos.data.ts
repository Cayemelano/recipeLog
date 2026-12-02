import { RecipeVideo } from '../models/recipe-video.model';
import { ARROCES_PASTA } from './recipes/arroces-pasta';
import { CARNES } from './recipes/carnes';
import { CUCHARA } from './recipes/cuchara';
import { GALLETAS } from './recipes/galletas';
import { HUEVOS_CENAS } from './recipes/huevos-cenas';
import { MUNDO } from './recipes/mundo';
import { PANES_MASAS } from './recipes/panes-masas';
import { PESCADOS } from './recipes/pescados';
import { POSTRES } from './recipes/postres';
import { REPOSTERIA } from './recipes/reposteria';
import { TAPAS } from './recipes/tapas';
import { VERDURAS } from './recipes/verduras';

/**
 * Catálogo curado de YouTube Shorts. Las visualizaciones (`views`) son una
 * instantánea de los datos públicos de YouTube tomada el 2 de diciembre de 2026.
 *
 * Cada categoría vive en su propio archivo
 * dentro de `recipes/`. Los ingredientes y pasos se han redactado a partir de lo
 * que se explica en cada vídeo; cuando el vídeo no da cantidades se proponen unas
 * razonables. El "tip" es siempre aportación propia de RecipesLog.
 */
const BY_CATEGORY: RecipeVideo[][] = [
  HUEVOS_CENAS,
  TAPAS,
  CUCHARA,
  CARNES,
  POSTRES,
  ARROCES_PASTA,
  VERDURAS,
  PESCADOS,
  REPOSTERIA,
  GALLETAS,
  MUNDO,
  PANES_MASAS,
];

/** Número de recetas más vistas que abren el recetario (una página completa). */
const FEATURED_COUNT = 12;

/** Intercala las categorías para que cada página sea variada. */
function interleave(groups: RecipeVideo[][]): RecipeVideo[] {
  const result: RecipeVideo[] = [];
  const longest = Math.max(...groups.map((g) => g.length));
  for (let i = 0; i < longest; i++) {
    for (const group of groups) {
      if (group[i]) result.push(group[i]);
    }
  }
  return result;
}

/**
 * Orden "Destacadas": primero los vídeos con más visualizaciones en YouTube
 * (la primera página) y después el resto intercalado por categorías.
 */
function featuredOrder(groups: RecipeVideo[][]): RecipeVideo[] {
  const top = groups
    .flat()
    .sort((a, b) => b.views - a.views)
    .slice(0, FEATURED_COUNT);
  const topIds = new Set(top.map((v) => v.id));
  const rest = interleave(groups.map((g) => g.filter((v) => !topIds.has(v.id))));
  return [...top, ...rest];
}

export const RECIPE_VIDEOS: RecipeVideo[] = featuredOrder(BY_CATEGORY);
