import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { HeroComponent } from '../../sections/01_hero/hero.component';
import { AboutMeComponent } from '../../sections/02_about-me/about-me.component';
import { SkillSetComponent } from '../../sections/03_skill-set/skill-set.component';
import { ProjectsComponent } from '../../sections/04_projects/projects.component';
import { ThoughtsComponent } from '../../sections/05_thoughts/thoughts.component';
import { ContactComponent } from '../../sections/06_contact/contact.component';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    RouterModule,
    HeroComponent,
    AboutMeComponent,
    SkillSetComponent,
    ProjectsComponent,
    ThoughtsComponent,
    ContactComponent,
  ],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  constructor(private translate: TranslateService) {}
}
