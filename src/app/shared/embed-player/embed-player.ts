import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { ConsentService } from '../../core/consent/consent.service';
import { RecipeVideo } from '../../core/models/recipe-video.model';
import {
  buildEmbedUrl,
  buildSourceUrl,
  isPlayerErrorMessage,
} from '../../core/utils/video-embed.util';
import { SafeResourceUrlPipe } from '../pipes/safe-resource-url.pipe';

/**
 * Reproductor embebido de YouTube. Escucha los eventos postMessage del
 * reproductor y, si el vídeo no se puede reproducir aquí, muestra una alternativa
 * con enlace al original en lugar de la pantalla de error de la plataforma.
 */
@Component({
  selector: 'app-embed-player',
  imports: [SafeResourceUrlPipe],
  templateUrl: './embed-player.html',
  styleUrl: './embed-player.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmbedPlayer {
  private readonly document = inject(DOCUMENT);
  private readonly origin = this.document.location.origin;
  private readonly frame = viewChild<ElementRef<HTMLIFrameElement>>('frame');
  /** Sin consentimiento no se carga el iframe de YouTube (y por tanto ninguna cookie suya). */
  protected readonly consent = inject(ConsentService);

  readonly video = input.required<RecipeVideo>();
  readonly autoplay = input(false);
  readonly muted = input(false);

  /** Se reinicia automáticamente al cambiar de vídeo. */
  protected readonly failed = linkedSignal({ source: this.video, computation: () => false });

  protected readonly embedUrl = computed(() =>
    buildEmbedUrl(this.video(), {
      autoplay: this.autoplay(),
      muted: this.muted(),
      origin: this.origin,
    }),
  );
  protected readonly sourceUrl = computed(() => buildSourceUrl(this.video()));

  constructor() {
    // Listener nativo en lugar de un host listener: los reproductores envían varios
    // mensajes por segundo (progreso, volumen…) y un host listener dispararía la
    // detección de cambios de Angular con cada uno. Así solo se actualiza la vista
    // cuando cambia la señal `failed`.
    const win = this.document.defaultView;
    const handler = (event: MessageEvent) => this.onMessage(event);
    win?.addEventListener('message', handler);
    inject(DestroyRef).onDestroy(() => win?.removeEventListener('message', handler));
  }

  protected onLoad(): void {
    // YouTube solo emite eventos tras recibir este "handshake" del IFrame API.
    this.frame()?.nativeElement.contentWindow?.postMessage(
      JSON.stringify({ event: 'listening', id: this.video().id, channel: 'widget' }),
      '*',
    );
  }

  private onMessage(event: MessageEvent): void {
    const frameWindow = this.frame()?.nativeElement.contentWindow;
    if (!frameWindow || event.source !== frameWindow) return;
    if (isPlayerErrorMessage(event.data)) this.failed.set(true);
  }
}
