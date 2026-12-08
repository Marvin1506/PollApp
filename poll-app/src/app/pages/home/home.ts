import { Component } from '@angular/core';
import { Header } from '../../components/header/header';
import { SurveyContent } from '../../components/survey-content/survey-content';

@Component({
  imports: [Header, SurveyContent],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})

/**
 * Home page component.
 * Displays the header and the survey content.
*/
export class Home {}
