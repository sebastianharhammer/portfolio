import { Component, inject, Input, Output } from '@angular/core';
import { Router } from '@angular/router';
import { RouterModule } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../services/language.service/language.service';
import { EventEmitter } from '@angular/core';

@Component({
  selector: 'app-header-mobile',
  imports: [RouterModule, TranslateModule],
  templateUrl: './header-mobile.component.html',
  styleUrl: './header-mobile.component.scss',
  standalone: true,
})
export class HeaderMobileComponent {
  @Input() isMobileMenuOpen: boolean = false;
  @Output() close = new EventEmitter<void>();
  router = inject(Router);

  closeDetail() {
    this.close.emit();
    localStorage.removeItem('projectDetailIsOpen');
  }
  isProjectDetailOpen = localStorage.getItem('projectDetailIsOpen');


  openMobileMenu() {
    this.isMobileMenuOpen = true;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  closeHeader() {
    this.close.emit();
  }

  scrollToSection(sectionId: string) {
    this.closeHeader();
    setTimeout(() => {
      if (this.isProjectDetailOpen) {
        this.closeDetail();
      }
    }, 100);
    setTimeout(() => {
      // On the legal pages the home sections are not rendered: go home first, then scroll once.
      if (!this.scrollToElement(sectionId)) {
        this.router.navigate(['/home']).then(() => {
          setTimeout(() => this.scrollToElement(sectionId), 300);
        });
      }
    }, 100);
  }

  /** Scrolls below the fixed mobile header; returns false when the section is not on the page. */
  private scrollToElement(sectionId: string): boolean {
    const element = document.getElementById(sectionId);
    if (!element) {
      return false;
    }
    const headerHeight = document.querySelector('.navbar-menu')?.clientHeight || 80;
    const offsetPosition = element.getBoundingClientRect().top + window.scrollY - headerHeight - 10;
    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    return true;
  }

  goBack(): void {
    this.router.navigate(['/']).then(() => {
      const savedPosition = localStorage.getItem('scrollPosition');
      if (savedPosition) {
        window.scrollTo(0, parseInt(savedPosition, 10));
        localStorage.removeItem('scrollPosition');
      }
    });
  }

  languageService = inject(LanguageService);

  get activeLanguage() {
    return this.languageService.activeLanguage;
  }

  useLanguage(language: string) {
    this.languageService.setLanguage(language);
  }
}
