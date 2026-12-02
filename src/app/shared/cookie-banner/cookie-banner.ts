import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConsentService } from '../../core/consent/consent.service';

@Component({
  selector: 'app-cookie-banner',
  imports: [RouterLink],
  template: `
    @if (consent.bannerVisible()) {
      <section class="banner" role="dialog" aria-labelledby="cookie-title" aria-live="polite">
        <div class="banner__text">
          <h2 id="cookie-title">Tu privacidad</h2>
          <p>
            RecipesLog solo guarda en tu navegador tus favoritos y esta preferencia. Los vídeos se
            reproducen con YouTube, que puede instalar cookies propias cuando los reproduces. Los
            anuncios se gestionan aparte, en el aviso de privacidad de Google.
            <a routerLink="/cookies">Más información</a>
          </p>
        </div>
        <div class="banner__actions">
          <button type="button" class="btn btn--ghost" (click)="consent.reject()">Solo necesarias</button>
          <button type="button" class="btn btn--primary" (click)="consent.accept()">Aceptar vídeos de YouTube</button>
        </div>
      </section>
    }
  `,
  styleUrl: './cookie-banner.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookieBanner {
  protected readonly consent = inject(ConsentService);
}
