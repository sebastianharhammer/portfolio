import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ScrollService } from '../../services/scroll.service/scroll.service';
import { LanguageService } from '../../services/language.service/language.service';

import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-legal-notice',
  imports: [TranslateModule, RouterModule],
  templateUrl: './legal-notice.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './legal-notice.component.scss'
})
export class LegalNoticeComponent {
  languageService = inject(LanguageService);

  private scrollService = inject(ScrollService);

  goBack(): void {
    this.scrollService.goBack();
  }
}
