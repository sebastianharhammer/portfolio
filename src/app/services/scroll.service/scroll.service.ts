import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

export const SCROLL_POSITION_KEY = 'scrollPosition';

/** Remembers the home page scroll position across visits to the legal pages. */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly router = inject(Router);

  /** Saves the current position, then opens `path` at its top. */
  openPage(path: string): Promise<void> {
    try {
      localStorage.setItem(SCROLL_POSITION_KEY, window.scrollY.toString());
    } catch {
      // Storage blocked or full: still navigate, just without a saved position.
    }
    return this.router.navigate([path]).then(() => window.scrollTo(0, 0));
  }

  /** Goes home and restores the saved position, if any. */
  goBack(): Promise<void> {
    return this.router.navigate(['/']).then(() => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(SCROLL_POSITION_KEY);
        localStorage.removeItem(SCROLL_POSITION_KEY);
      } catch {
        // Storage unavailable: nothing to restore.
      }
      if (saved) {
        window.scrollTo(0, parseInt(saved, 10));
      }
    });
  }
}
