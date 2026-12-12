import { Component } from '@angular/core';
import { Header } from '../../components/header/header';
import { SurveyContent } from '../../components/survey-content/survey-content';
import { CreateSurvey } from '../../components/create-survey/create-survey';


@Component({
  imports: [Header, SurveyContent, CreateSurvey],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})

/**
 * Home page component.
 * Displays the header and the survey content.
*/
export class Home {
  /** Controls whether the survey creation component is visible. */
  showCreateSurvey = false;

  /** Opens the survey creation component. */
  openCreateSurvey(): void {
    this.showCreateSurvey = true;
  }

  /** Returns to the home page. */
  closeCreateSurvey(): void {
    this.showCreateSurvey = false;
  }
}
