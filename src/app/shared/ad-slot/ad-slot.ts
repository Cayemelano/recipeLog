import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  input,
  viewChild,
} from '@angular/core';
import { ADS_CONFIG, ADS_PLACEHOLDER_SLOT, adsConfigured } from '../../core/ads/ads.config';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Bloque de anuncio adaptable de AdSense. El script y el aviso de consentimiento de Google
 * se cargan desde `index.html`; aquí solo se crea el hueco y se pide un anuncio para él.
 */
@Component({
  selector: 'app-ad-slot',
  template: `
    @if (enabled()) {
      <aside class="ad" aria-label="Publicidad">
        <span class="ad__label">Publicidad</span>
        <ins
          #ins
          class="adsbygoogle"
          style="display:block"
          [attr.data-ad-client]="client"
          [attr.data-ad-slot]="slot()"
          data-ad-format="auto"
          data-full-width-responsive="true"
        ></ins>
      </aside>
    }
  `,
  styleUrl: './ad-slot.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdSlot {
  /** ID del bloque (`data-ad-slot`) creado en AdSense. */
  readonly slot = input.required<string>();

  /** Sin ID de editor o de bloque reales no se pide ningún anuncio. */
  protected readonly enabled = computed(
    () => adsConfigured() && this.slot() !== ADS_PLACEHOLDER_SLOT,
  );
  protected readonly client = ADS_CONFIG.client;
  private readonly ins = viewChild<ElementRef<HTMLElement>>('ins');

  constructor() {
    afterNextRender(() => {
      const el = this.ins()?.nativeElement;
      // Cada <ins> admite una sola petición; si ya tiene anuncio, no se repite.
      if (!el || el.dataset['adsbygoogleStatus']) return;
      try {
        (window.adsbygoogle = window.adsbygoogle ?? []).push({});
      } catch {
        /* bloqueador de anuncios o script no disponible: el hueco queda vacío */
      }
    });
  }
}
