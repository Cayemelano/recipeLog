/**
 * Configuración de Google AdSense.
 *
 * Sustituye los valores de ejemplo por los de tu cuenta (AdSense > Anuncios > Por bloque de anuncios).
 * El ID de editor también aparece en `src/index.html` y en `public/ads.txt`: cámbialo en los tres sitios.
 * Mientras el ID sea el de ejemplo, los bloques de anuncios no se pintan.
 */
export const ADS_CONFIG = {
  /** ID de editor, con el formato `ca-pub-1234567890123456`. */
  client: 'ca-pub-5200668477677389',
  /** ID de cada bloque de anuncios (`data-ad-slot`). */
  slots: {
    /** Bloque adaptable bajo la cuadrícula de recetas. */
    feed: '0000000000',
  },
} as const;

export const ADS_PLACEHOLDER_CLIENT = 'ca-pub-0000000000000000';

export const ADS_PLACEHOLDER_SLOT = '0000000000';

export const adsConfigured = (): boolean =>
  (ADS_CONFIG.client as string) !== ADS_PLACEHOLDER_CLIENT;
