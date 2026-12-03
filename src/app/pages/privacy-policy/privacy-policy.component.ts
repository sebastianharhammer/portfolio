import { Component, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ScrollService } from '../../services/scroll.service/scroll.service';
import { LanguageService } from '../../services/language.service/language.service';

import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-privacy-policy',
  imports: [TranslateModule, RouterModule],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.scss'
})
export class PrivacyPolicyComponent {
  languageService = inject(LanguageService);

  private scrollService = inject(ScrollService);

  goBack(): void {
    this.scrollService.goBack();
  }
}
