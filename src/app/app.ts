import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { adsConfigured } from './core/ads/ads.config';
import { ConsentService } from './core/consent/consent.service';
import { SiteHeader } from './layout/site-header/site-header';
import { CookieBanner } from './shared/cookie-banner/cookie-banner';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, SiteHeader, CookieBanner],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly year = new Date().getFullYear();
  protected readonly consent = inject(ConsentService);
  protected readonly adsEnabled = adsConfigured();

  /** Reabre el aviso de consentimiento de Google (CMP de AdSense) para cambiar la elección. */
  protected openAdPrivacy(): void {
    type GoogleFc = {
      callbackQueue?: Record<string, () => void>[];
      showRevocationMessage?: () => void;
    };
    const w = window as unknown as { googlefc?: GoogleFc };
    const fc = (w.googlefc ??= {});
    (fc.callbackQueue ??= []).push({
      CONSENT_DATA_READY: () => w.googlefc?.showRevocationMessage?.(),
    });
  }
}
