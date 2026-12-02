import { Injectable, computed, signal } from '@angular/core';

export type ConsentStatus = 'pending' | 'accepted' | 'rejected';

interface StoredConsent {
  status: Exclude<ConsentStatus, 'pending'>;
  /** Versión de la política aceptada: si cambia, se vuelve a preguntar. */
  version: number;
  date: string;
}

const STORAGE_KEY = 'recipeslog.consent';
const POLICY_VERSION = 2;

/**
 * Consentimiento para contenido de terceros (reproductor de YouTube), que es lo
 * único de la web que puede instalar cookies. El almacenamiento local propio
 * (favoritos y esta preferencia) es técnico y no requiere consentimiento.
 */
@Injectable({ providedIn: 'root' })
export class ConsentService {
  private readonly stored = signal<StoredConsent | null>(this.read());
  /** Permite reabrir el banner desde el pie de página. */
  private readonly reopened = signal(false);

  readonly status = computed<ConsentStatus>(() => this.stored()?.status ?? 'pending');
  readonly videosAllowed = computed(() => this.status() === 'accepted');
  readonly bannerVisible = computed(() => this.status() === 'pending' || this.reopened());

  accept(): void {
    this.save('accepted');
  }

  reject(): void {
    this.save('rejected');
  }

  reopen(): void {
    this.reopened.set(true);
  }

  private save(status: StoredConsent['status']): void {
    const value: StoredConsent = { status, version: POLICY_VERSION, date: new Date().toISOString() };
    this.stored.set(value);
    this.reopened.set(false);
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(value));
    } catch {
      /* sin almacenamiento: la decisión dura lo que la sesión */
    }
  }

  private read(): StoredConsent | null {
    try {
      const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
      const value = raw ? (JSON.parse(raw) as StoredConsent) : null;
      return value?.version === POLICY_VERSION ? value : null;
    } catch {
      return null;
    }
  }
}
