import { TestBed } from '@angular/core/testing';
import { RecipeVideoService } from './recipe-video.service';

describe('RecipeVideoService', () => {
  let service: RecipeVideoService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(RecipeVideoService);
  });

  it('toggles likes and exposes them as favorites', () => {
    const [first, second] = service.videos();
    expect(service.favorites()).toEqual([]);

    service.toggleLike(second.id);
    service.toggleLike(first.id);
    expect(service.isLiked(first.id)).toBe(true);
    // Mantiene el orden del catálogo, no el del clic.
    expect(service.favorites().map((v) => v.id)).toEqual([first.id, second.id]);

    service.toggleLike(first.id);
    expect(service.favorites().map((v) => v.id)).toEqual([second.id]);
    expect(service.likedCount()).toBe(1);
  });

  it('persists likes in localStorage', () => {
    const video = service.videos()[0];
    service.toggleLike(video.id);
    expect(JSON.parse(localStorage.getItem('recipeslog.likes')!)).toEqual([video.id]);
  });

  it('has unique ids and video ids in the catalog', () => {
    const videos = service.videos();
    expect(new Set(videos.map((v) => v.id)).size).toBe(videos.length);
    expect(new Set(videos.map((v) => v.videoId)).size).toBe(videos.length);
  });

  it('has a complete recipe sheet for every video', () => {
    for (const v of service.videos()) {
      expect(v.videoId, v.id).toMatch(/^[\w-]{11}$/);
      expect(v.recipe.ingredients.length, v.id).toBeGreaterThan(1);
      expect(v.recipe.steps.length, v.id).toBeGreaterThan(1);
      expect(v.recipe.tip, v.id).not.toBe('');
      expect(v.views, v.id).toBeGreaterThan(0);
    }
  });
});
