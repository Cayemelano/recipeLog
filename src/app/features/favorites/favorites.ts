import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RecipeVideoService } from '../../core/services/recipe-video.service';
import { VideoFeed } from '../video-feed/video-feed';

@Component({
  selector: 'app-favorites',
  imports: [VideoFeed],
  template: `
    <section class="hero hero--compact">
      <div class="container">
        <p class="hero__eyebrow">Tu recetario</p>
        <h1 class="hero__title">Favoritos</h1>
        <p class="hero__lead">
          Las recetas que has guardado. Se conservan en este navegador aunque cierres la página.
        </p>
      </div>
    </section>

    <div class="container content">
      <app-video-feed [videos]="favorites()" heading="Guardadas" [favoritesMode]="true" />
    </div>
  `,
  styleUrl: '../home/home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Favorites {
  protected readonly favorites = inject(RecipeVideoService).favorites;
}
