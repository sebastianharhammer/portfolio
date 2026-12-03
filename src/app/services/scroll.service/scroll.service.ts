import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

export const SCROLL_POSITION_KEY = 'scrollPosition';

/** Remembers the home page scroll position across visits to the legal pages. */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  private readonly router = inject(Router);

  /** Saves the current position, then opens `path` at its top. */
  openPage(path: string): Promise<void> {
    localStorage.setItem(SCROLL_POSITION_KEY, window.scrollY.toString());
    return this.router.navigate([path]).then(() => window.scrollTo(0, 0));
  }

  /** Goes home and restores the saved position, if any. */
  goBack(): Promise<void> {
    return this.router.navigate(['/']).then(() => {
      const saved = localStorage.getItem(SCROLL_POSITION_KEY);
      if (saved) {
        window.scrollTo(0, parseInt(saved, 10));
        localStorage.removeItem(SCROLL_POSITION_KEY);
      }
    });
  }
}
