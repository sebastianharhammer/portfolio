import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../services/language.service/language.service';
import { LogoComponent } from '../../shared/logo/logo.component';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { ScrollService } from '../../services/scroll.service/scroll.service';
import { LazyBackgroundDirective } from '../../directives/lazy-background.directive';
import { TrimmedMinLengthDirective } from '../../directives/trimmed-min-length.directive';
@Component({
  selector: 'app-contact',
  imports: [TranslateModule, LogoComponent, FormsModule, CommonModule, LazyBackgroundDirective, TrimmedMinLengthDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
})
export class ContactComponent {
  languageService = inject(LanguageService);
  http = inject(HttpClient);
  private scrollService = inject(ScrollService);

  contactData = {
    name: '',
    email: '',
    message: '',
    checkbox: false,
    hp_x7k: '', // honeypot, must stay empty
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
  showRateLimitMessage = false;

  // Validation lives in the template (required, minlength, maxlength, pattern,
  // required checkbox); the send button is bound to contactForm.invalid.
  onSubmit(ngForm: NgForm) {
    if (!ngForm.valid) {
      return;
    }
    this.http.post(this.endPoint, this.payload(), this.httpOptions).subscribe({
      next: () => {
        ngForm.resetForm();
        this.showFeedback('success');
      },
      error: (error: HttpErrorResponse) => {
        console.error(error);
        this.showFeedback(error.status === 429 ? 'rateLimit' : 'error');
      },
    });
  }

  /** Sends trimmed text, the same values the validators and the server check. */
  private payload() {
    const d = this.contactData;
    return { ...d, name: d.name.trim(), email: d.email.trim(), message: d.message.trim() };
  }

  private showFeedback(kind: 'success' | 'error' | 'rateLimit') {
    this.showSuccessMessage = kind === 'success';
    this.showErrorMessage = kind === 'error';
    this.showRateLimitMessage = kind === 'rateLimit';
    setTimeout(() => {
      this.showSuccessMessage = false;
      this.showErrorMessage = false;
      this.showRateLimitMessage = false;
    }, 5000);
  }

  openPrivacyPolicy() {
    this.scrollService.openPage('/privacy-policy');
  }

  openLegalNotice() {
    this.scrollService.openPage('/legal-notice');
  }
}
