import { Component, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../services/language.service/language.service';
import { LogoComponent } from '../../shared/logo/logo.component';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LazyBackgroundDirective } from '../../directives/lazy-background.directive';
@Component({
  selector: 'app-contact',
  imports: [TranslateModule, LogoComponent, FormsModule, CommonModule, LazyBackgroundDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  standalone: true,
})
export class ContactComponent {
  languageService = inject(LanguageService);
  http = inject(HttpClient);
  router = inject(Router);

  contactData = {
    name: '',
    email: '',
    message: '',
    checkbox: false,
    website: '',
  };

  private readonly endPoint = 'https://sebastian-harhammer.com/sendMail.php';
  private readonly httpOptions = {
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
  };

  showSuccessMessage = false;
  showErrorMessage = false;

  // Validation lives in the template (required, minlength, maxlength, pattern,
  // required checkbox); the send button is bound to contactForm.invalid.
  onSubmit(ngForm: NgForm) {
    if (!ngForm.valid) {
      return;
    }
    this.http.post(this.endPoint, this.contactData, this.httpOptions).subscribe({
      next: () => {
        ngForm.resetForm();
        this.showFeedback('success');
      },
      error: (error) => {
        console.error(error);
        this.showFeedback('error');
      },
    });
  }

  private showFeedback(kind: 'success' | 'error') {
    this.showSuccessMessage = kind === 'success';
    this.showErrorMessage = kind === 'error';
    setTimeout(() => {
      this.showSuccessMessage = false;
      this.showErrorMessage = false;
    }, 5000);
  }

  openPrivacyPolicy() {
    this.openPage('/privacy-policy');
  }

  openLegalNotice() {
    this.openPage('/legal-notice');
  }

  /** Remembers where the visitor was, then opens the page at its top. */
  private openPage(path: string) {
    localStorage.setItem('scrollPosition', window.scrollY.toString());
    this.router.navigate([path]).then(() => window.scrollTo(0, 0));
  }
}
