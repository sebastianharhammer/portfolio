import { Component, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';

import { LanguageService } from '../../services/language.service/language.service';
import { TranslateModule } from '@ngx-translate/core';
import { ProjectDetailComponent } from './project-detail/project-detail.component';

@Component({
  selector: 'app-projects',
  imports: [TranslateModule, ProjectDetailComponent],
  templateUrl: './projects.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements OnDestroy {
 languageService = inject(LanguageService);
 selectedProject: string = '';

 isProjectDetailVisible = false;

 openProjectDetail(project: string) {
  this.isProjectDetailVisible = true;
  localStorage.setItem('projectDetailIsOpen', 'true');
  this.selectedProject = project;
  document.body.style.overflow = 'hidden';
 }

 closeProjectDetail() {
  this.isProjectDetailVisible = false;
  document.body.style.overflow = 'auto';
 }
 ngOnDestroy() {
  // Never leave the page scroll-locked if we are destroyed while the detail view is open.
  if (this.isProjectDetailVisible) {
   document.body.style.overflow = 'auto';
  }
 }
}
