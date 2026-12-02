import { Injectable, computed, signal } from '@angular/core';
import { RECIPE_VIDEOS } from '../data/recipe-videos.data';
import { RecipeVideo } from '../models/recipe-video.model';

const LIKES_STORAGE_KEY = 'recipeslog.likes';

@Injectable({ providedIn: 'root' })
export class RecipeVideoService {
  readonly videos = signal<RecipeVideo[]>(RECIPE_VIDEOS).asReadonly();
  private readonly likedIds = signal<ReadonlySet<string>>(this.readLikes());

  readonly favorites = computed(() => {
    const liked = this.likedIds();
    return this.videos().filter((v) => liked.has(v.id));
  });

  readonly likedCount = computed(() => this.favorites().length);

  getById(id: string): RecipeVideo | undefined {
    return this.videos().find((v) => v.id === id);
  }

  isLiked(id: string): boolean {
    return this.likedIds().has(id);
  }

  toggleLike(id: string): void {
    const next = new Set(this.likedIds());
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    this.likedIds.set(next);
    this.persistLikes(next);
  }

  private readLikes(): Set<string> {
    try {
      const raw = globalThis.localStorage?.getItem(LIKES_STORAGE_KEY);
      return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set();
    }
  }

  private persistLikes(ids: Set<string>): void {
    try {
      globalThis.localStorage?.setItem(LIKES_STORAGE_KEY, JSON.stringify([...ids]));
    } catch {
      /* almacenamiento no disponible: los likes quedan solo en memoria */
    }
  }
}
