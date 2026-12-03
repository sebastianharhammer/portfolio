import { Component, inject } from '@angular/core';

import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LanguageService } from '../../services/language.service/language.service';
import { TranslateModule } from '@ngx-translate/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LazyBackgroundDirective } from '../../directives/lazy-background.directive';
interface PeelOffImage {
  src: string;
  alt: string;
  topPart: string;
  bottomPart: string;
}

@Component({
  selector: 'app-skill-set',
  imports: [TranslateModule, LazyBackgroundDirective],
  templateUrl: './skill-set.component.html',
  styleUrl: './skill-set.component.scss',
})

export class SkillSetComponent {

  languageService = inject(LanguageService);
  peelOffIndex = 0;
  peelOffImages: PeelOffImage[] = [];
  currentImage!: PeelOffImage;
  bottomPartText0 = '';
  topPartText2 = '';
  
  constructor() {
    // Re-pick the language-specific sticker images on every switch; stops when the component is destroyed.
    this.languageService.activeLanguage$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.initalizePeelOffLanguage();
    });
  }



  initalizePeelOffLanguage() {

    if (this.languageService.activeLanguage === 'en') {
      this.bottomPartText0 = 'assets/img/skills/sticker_text_closed_en.svg';
      this.topPartText2 = 'assets/img/skills/sticker_text_open_en.svg';
    } else {
      this.bottomPartText0 = 'assets/img/skills/sticker_text_closed_de.svg';
      this.topPartText2 = 'assets/img/skills/sticker_text_open_de.svg';
    }

    this.peelOffImages = [
      {
        src: 'assets/img/skills/sticker_full.webp',
        alt: 'sticker',
        topPart: 'assets/img/skills/sticker_arrow.svg',
        bottomPart: this.bottomPartText0,
      },
      {
        src: 'assets/img/skills/sticker_first_peel.webp',
        alt: 'sticker_first_peel',
        topPart: '',
        bottomPart: '',
      },
      {
        src: 'assets/img/skills/sticker_peel_off.webp',
        alt: 'sticker_peel_off',
        topPart: this.topPartText2,
        bottomPart: 'assets/img/skills/sticker_icons_open.svg',
      },
    ];
    this.currentImage = this.peelOffImages[this.peelOffIndex];
  
  }

  img = {
    src: 'assets/img/skills/sticker.svg',
    alt: 'sticker',
    title: 'Sticker',
  };

  icons = [
    { src: 'assets/img/skills/js.svg', alt: 'JavaScript', title: 'JavaScript' },
    { src: 'assets/img/skills/ts.svg', alt: 'TypeScript', title: 'TypeScript' },
    { src: 'assets/img/skills/angular.svg', alt: 'Angular', title: 'Angular' },
    { src: 'assets/img/skills/html.svg', alt: 'HTML', title: 'HTML' },
    { src: 'assets/img/skills/css.svg', alt: 'CSS', title: 'CSS/SCSS' },
    { src: 'assets/img/skills/linux.svg', alt: 'Linux', title: 'Linux' },
    { src: 'assets/img/skills/raspberry_pi - Kopie - Kopie.svg', alt: 'Raspberry Pi', title: 'Raspberry Pi' },
    { src: 'assets/img/skills/shellScripting.svg', alt: 'Shell Scripting', title: 'Shell Scripting' },
    { src: 'assets/img/skills/grafana.png', alt: 'Grafana', title: 'Grafana' },
    { src: 'assets/img/skills/Prometheus.svg', alt: 'Prometheus', title: 'Prometheus' },
    { src: 'assets/img/skills/restApi.svg', alt: 'restApi', title: 'Rest API' },
    { src: 'assets/img/skills/git.svg', alt: 'git', title: 'Git' },
    {
      src: 'assets/img/skills/firebase.svg',
      alt: 'firebase',
      title: 'Firebase',
    },
    { src: 'assets/img/skills/scrum.svg', alt: 'scrum', title: 'Scrum' },
    {
      src: 'assets/img/skills/materialDesign.svg',
      alt: 'materialDesign',
      title: 'Material Design',
    },
  ];

  peelOff() {
    if (this.peelOffIndex < this.peelOffImages.length - 1) {
      setTimeout(() => {
        this.peelOffIndex++;
        this.currentImage = this.peelOffImages[this.peelOffIndex];
      }, 500);
      setTimeout(() => {
        this.peelOffIndex++;
        this.currentImage = this.peelOffImages[this.peelOffIndex];
      }, 250);
    }
  }
}






/* import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { LanguageService } from '../../services/language.service/language.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-skill-set',
  imports: [CommonModule, TranslateModule],
  templateUrl: './skill-set.component.html',
  styleUrl: './skill-set.component.scss',
})
export class SkillSetComponent {
  languageService = inject(LanguageService);
  bottomPartText0 = '';
  topPartText2 = '';

  constructor() {
    this.languageService.languageToggle.subscribe((language) => {
    });
  }

  ngOnInit() {
    this.initalizePeelOffLanguage();
  }

  initalizePeelOffLanguage() {
    if (this.languageService.activeLanguage === 'en') {
      this.bottomPartText0 = 'assets/img/skills/sticker_text_open_en.svg';
      this.topPartText2 = 'assets/img/skills/sticker_text_closed_en.svg';
    } else {
      this.bottomPartText0 = 'assets/img/skills/sticker_text_open_de.svg';
      this.topPartText2 = 'assets/img/skills/sticker_text_closed_de.svg';
    }
  }

  img = {
    src: 'assets/img/skills/sticker.svg',
    alt: 'sticker',
    title: 'Sticker',
  };

  icons = [
    { src: 'assets/img/skills/html.svg', alt: 'HTML', title: 'HTML' },
    { src: 'assets/img/skills/css.svg', alt: 'CSS', title: 'CSS' },
    { src: 'assets/img/skills/js.svg', alt: 'JavaScript', title: 'JavaScript' },
    { src: 'assets/img/skills/ts.svg', alt: 'TypeScript', title: 'TypeScript' },
    { src: 'assets/img/skills/angular.svg', alt: 'Angular', title: 'Angular' },
    { src: 'assets/img/skills/restApi.svg', alt: 'restApi', title: 'Rest API' },
    { src: 'assets/img/skills/git.svg', alt: 'git', title: 'Git' },
    {
      src: 'assets/img/skills/firebase.svg',
      alt: 'firebase',
      title: 'Firebase',
    },
    { src: 'assets/img/skills/scrum.svg', alt: 'scrum', title: 'Scrum' },
    {
      src: 'assets/img/skills/materialDesign.svg',
      alt: 'materialDesign',
      title: 'Material Design',
    },
  ];

  peelOffImages = [
    {
      src: 'assets/img/skills/sticker_full.png',
      alt: 'sticker',
      topPart: 'assets/img/skills/sticker_arrow.svg',
      bottomPart: this.bottomPartText0,
    },
    {
      src: 'assets/img/skills/sticker_first_peel.png',
      alt: 'sticker_first_peel',
      topPart: '',
      bottomPart: '',
    },
    {
      src: 'assets/img/skills/sticker_peel_off.png',
      alt: 'sticker_peel_off',
      topPart: this.topPartText2,
      bottomPart: 'assets/img/skills/sticker_icons_open.svg',
    },
  ];

  peelOffIndex = 0;
  currentImage = this.peelOffImages[this.peelOffIndex];

  peelOff() {
    if (this.peelOffIndex < this.peelOffImages.length - 1) {
      setTimeout(() => {
        this.peelOffIndex++;
        this.currentImage = this.peelOffImages[this.peelOffIndex];
      }, 500);
      setTimeout(() => {
        this.peelOffIndex++;
        this.currentImage = this.peelOffImages[this.peelOffIndex];
      }, 250);
    }
  }
}
 */