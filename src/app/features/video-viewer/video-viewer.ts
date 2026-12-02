import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  OnDestroy,
  OnInit,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RecipeTag, RecipeVideo } from '../../core/models/recipe-video.model';
import { RecipeVideoService } from '../../core/services/recipe-video.service';
import { formatIngredient } from '../../core/utils/quantity.util';
import { buildSourceUrl } from '../../core/utils/video-embed.util';
import { EmbedPlayer } from '../../shared/embed-player/embed-player';
import { CompactNumberPipe } from '../../shared/pipes/compact-number.pipe';

type Tab = 'ingredients' | 'steps';

const TAG_LABELS: Record<RecipeTag, string> = {
  'sin-horno': 'Sin horno',
  vegetariana: 'Vegetariana',
  economica: 'Económica',
  aprovechamiento: 'Aprovechamiento',
  dulce: 'Dulce',
};

@Component({
  selector: 'app-video-viewer',
  imports: [EmbedPlayer, CompactNumberPipe],
  templateUrl: './video-viewer.html',
  styleUrl: './video-viewer.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    '[attr.aria-label]': 'video().title',
    '(document:keydown.escape)': 'close.emit()',
    '(document:keydown.arrowright)': 'hasNext() && next.emit()',
    '(document:keydown.arrowleft)': 'hasPrevious() && previous.emit()',
  },
})
export class VideoViewer implements OnInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private readonly videoService = inject(RecipeVideoService);
  private readonly closeButton = viewChild<ElementRef<HTMLButtonElement>>('closeBtn');
  private previouslyFocused: HTMLElement | null = null;
  private copyTimer?: ReturnType<typeof setTimeout>;

  readonly video = input.required<RecipeVideo>();
  readonly hasPrevious = input(false);
  readonly hasNext = input(false);

  readonly close = output<void>();
  readonly previous = output<void>();
  readonly next = output<void>();

  protected readonly recipe = computed(() => this.video().recipe);
  protected readonly sourceUrl = computed(() => buildSourceUrl(this.video()));
  protected readonly liked = computed(() => this.videoService.isLiked(this.video().id));
  protected readonly tags = computed(() => this.recipe().tags.map((t) => TAG_LABELS[t]));

  // Estado de la ficha: se reinicia al cambiar de receta.
  protected readonly tab = linkedSignal<RecipeVideo, Tab>({ source: this.video, computation: () => 'ingredients' });
  protected readonly servings = linkedSignal(() => this.video().recipe.servings);
  protected readonly checked = linkedSignal<RecipeVideo, ReadonlySet<number>>({
    source: this.video,
    computation: () => new Set(),
  });
  protected readonly copied = signal(false);

  protected readonly ingredients = computed(() => {
    const factor = this.servings() / this.recipe().servings;
    return this.recipe().ingredients.map((i) => formatIngredient(i, factor));
  });

  ngOnInit(): void {
    this.previouslyFocused = this.document.activeElement as HTMLElement | null;
    this.document.body.style.overflow = 'hidden';
    queueMicrotask(() => this.closeButton()?.nativeElement.focus());
  }

  ngOnDestroy(): void {
    clearTimeout(this.copyTimer);
    this.document.body.style.overflow = '';
    this.previouslyFocused?.focus();
  }

  protected toggleLike(): void {
    this.videoService.toggleLike(this.video().id);
  }

  protected changeServings(delta: number): void {
    this.servings.update((s) => Math.min(12, Math.max(1, s + delta)));
  }

  protected toggleChecked(index: number): void {
    this.checked.update((current) => {
      const next = new Set(current);
      if (!next.delete(index)) next.add(index);
      return next;
    });
  }

  protected async copyShoppingList(): Promise<void> {
    const pending = this.ingredients().filter((_, i) => !this.checked().has(i));
    const text = [
      `${this.video().title} · ${this.servings()} raciones`,
      ...pending.map((line) => `• ${line}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      this.copied.set(true);
      clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => this.copied.set(false), 2000);
    } catch {
      /* portapapeles no disponible (p. ej. contexto no seguro) */
    }
  }
}
