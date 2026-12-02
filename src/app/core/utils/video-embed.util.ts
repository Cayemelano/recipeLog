import { RecipeVideo } from '../models/recipe-video.model';

export interface EmbedOptions {
  autoplay?: boolean;
  muted?: boolean;
  /** Origen de la página; YouTube lo necesita para enviar eventos (errores) por postMessage. */
  origin?: string;
}

/** URL del reproductor embebido de YouTube (dominio sin cookies). */
export function buildEmbedUrl(video: RecipeVideo, opts: EmbedOptions = {}): string {
  const params = new URLSearchParams({
    autoplay: opts.autoplay ? '1' : '0',
    mute: opts.muted ? '1' : '0',
    playsinline: '1',
    rel: '0',
    enablejsapi: '1',
    cc_lang_pref: 'es',
    hl: 'es',
  });
  if (opts.origin) params.set('origin', opts.origin);
  return `https://www.youtube-nocookie.com/embed/${video.videoId}?${params}`;
}

/** URL pública del vídeo en YouTube. */
export function buildSourceUrl(video: RecipeVideo): string {
  return `https://www.youtube.com/shorts/${video.videoId}`;
}

/** Portada pública del vídeo. */
export function buildThumbnailUrl(video: RecipeVideo): string {
  return `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`;
}

/**
 * Indica si un mensaje postMessage del reproductor de YouTube notifica un error
 * de reproducción (vídeo eliminado, privado o con la inserción desactivada).
 */
export function isPlayerErrorMessage(data: unknown): boolean {
  if (typeof data !== 'string') return false;
  try {
    const msg = JSON.parse(data) as Record<string, unknown> | null;
    return msg?.['event'] === 'onError';
  } catch {
    return false;
  }
}
