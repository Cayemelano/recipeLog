import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ADS_CONFIG } from '../../core/ads/ads.config';
import { RecipeTag, RecipeVideo } from '../../core/models/recipe-video.model';
import { RecipeVideoService } from '../../core/services/recipe-video.service';
import { VideoCard } from '../video-card/video-card';
import { VideoViewer } from '../video-viewer/video-viewer';
import { AdSlot } from '../../shared/ad-slot/ad-slot';

type QuickFilter = 'all' | 'rapida' | RecipeTag;
type SortOrder = 'featured' | 'popular' | 'fastest';

const PAGE_SIZE = 12;

const QUICK_FILTERS: { value: QuickFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'rapida', label: 'En 15 min' },
  { value: 'sin-horno', label: 'Sin horno' },
  { value: 'vegetariana', label: 'Vegetarianas' },
  { value: 'economica', label: 'Económicas' },
  { value: 'aprovechamiento', label: 'Aprovechamiento' },
  { value: 'dulce', label: 'Dulces' },
];

const SORT_OPTIONS: { value: SortOrder; label: string }[] = [
  { value: 'featured', label: 'Destacadas' },
  { value: 'popular', label: 'Más vistas' },
  { value: 'fastest', label: 'Más rápidas' },
];

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

@Component({
  selector: 'app-video-feed',
  imports: [VideoCard, VideoViewer, RouterLink, AdSlot],
  templateUrl: './video-feed.html',
  styleUrl: './video-feed.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoFeed {
  private readonly videoService = inject(RecipeVideoService);
  private readonly top = viewChild.required<ElementRef<HTMLElement>>('top');

  readonly videos = input.required<RecipeVideo[]>();
  readonly eyebrow = input('');
  readonly heading = input.required<string>();
  /** Muestra el estado vacío propio de la página de favoritos. */
  readonly favoritesMode = input(false);

  protected readonly quickFilters = QUICK_FILTERS;
  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly adSlot = ADS_CONFIG.slots.feed;

  protected readonly query = signal('');
  protected readonly quick = signal<QuickFilter>('all');
  protected readonly category = signal('all');
  protected readonly sort = signal<SortOrder>('featured');

  protected readonly categories = computed(() =>
    [...new Set(this.videos().map((v) => v.category))].sort((a, b) => a.localeCompare(b, 'es')),
  );

  /** Solo un vídeo se reproduce en línea a la vez. */
  protected readonly playingId = signal<string | null>(null);
  protected readonly expandedId = signal<string | null>(null);

  protected readonly filtered = computed(() => {
    const q = normalize(this.query().trim());
    const quick = this.quick();
    const category = this.category();

    const result = this.videos().filter((v) => {
      if (category !== 'all' && v.category !== category) return false;
      if (quick === 'rapida' && v.recipe.prepMinutes > 15) return false;
      if (quick !== 'all' && quick !== 'rapida' && !v.recipe.tags.includes(quick)) return false;
      if (!q) return true;
      const haystack = [v.title, v.category, v.author, ...v.recipe.ingredients.map((i) => i.name)].join(' ');
      return normalize(haystack).includes(q);
    });

    switch (this.sort()) {
      case 'popular':
        return [...result].sort((a, b) => b.views - a.views);
      case 'fastest':
        return [...result].sort((a, b) => a.recipe.prepMinutes - b.recipe.prepMinutes);
      default:
        return result;
    }
  });

  // ---- Paginación
  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  /** Si la lista se acorta (p. ej. al quitar favoritos) la página se ajusta sola. */
  protected readonly page = linkedSignal<number, number>({
    source: this.pageCount,
    computation: (count, previous) => Math.min(previous?.value ?? 1, count),
  });
  protected readonly paged = computed(() => {
    const start = (this.page() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });
  protected readonly range = computed(() => {
    const total = this.filtered().length;
    const start = total ? (this.page() - 1) * PAGE_SIZE + 1 : 0;
    return { start, end: Math.min(this.page() * PAGE_SIZE, total), total };
  });
  /** Números de página a mostrar, con huecos (null) cuando hay muchas. */
  protected readonly pageItems = computed(() => {
    const count = this.pageCount();
    const current = this.page();
    const pages: (number | null)[] = [];
    for (let p = 1; p <= count; p++) {
      if (count <= 7 || p === 1 || p === count || Math.abs(p - current) <= 1) {
        pages.push(p);
      } else if (pages.at(-1) !== null) {
        pages.push(null);
      }
    }
    return pages;
  });

  protected readonly hasActiveFilters = computed(
    () => !!this.query().trim() || this.quick() !== 'all' || this.category() !== 'all',
  );

  /**
   * Se busca en el catálogo completo para que el visor siga abierto aunque el vídeo
   * deje de estar en la lista (p. ej. al quitar un favorito desde el propio visor).
   */
  protected readonly expandedVideo = computed(() => {
    const id = this.expandedId();
    return id ? (this.videoService.getById(id) ?? null) : null;
  });
  private readonly expandedIndex = computed(() =>
    this.filtered().findIndex((v) => v.id === this.expandedId()),
  );
  protected readonly hasPrevious = computed(() => this.expandedIndex() > 0);
  protected readonly hasNext = computed(() => {
    const i = this.expandedIndex();
    return i !== -1 && i < this.filtered().length - 1;
  });

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.resetView();
  }

  protected onCategory(event: Event): void {
    this.category.set((event.target as HTMLSelectElement).value);
    this.resetView();
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as SortOrder);
    this.resetView();
  }

  protected setQuick(value: QuickFilter): void {
    this.quick.set(value);
    this.resetView();
  }

  protected clearFilters(): void {
    this.query.set('');
    this.quick.set('all');
    this.category.set('all');
    this.resetView();
  }

  protected goToPage(page: number): void {
    if (page < 1 || page > this.pageCount() || page === this.page()) return;
    this.page.set(page);
    this.playingId.set(null);
    this.top().nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected openViewer(id: string): void {
    this.playingId.set(null);
    this.expandedId.set(id);
  }

  protected step(delta: number): void {
    const target = this.expandedIndex() + delta;
    const next = this.filtered()[target];
    if (this.expandedIndex() === -1 || !next) return;
    this.expandedId.set(next.id);
    // Mantiene la cuadrícula en la página del vídeo que se está viendo.
    this.page.set(Math.floor(target / PAGE_SIZE) + 1);
  }

  private resetView(): void {
    this.page.set(1);
    this.playingId.set(null);
  }
}
