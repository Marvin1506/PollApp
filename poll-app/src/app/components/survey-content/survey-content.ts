import { RouterLink } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { Supabase } from '../../services/supabase';

@Component({
  imports: [RouterLink],
  selector: 'app-survey-content',
  styleUrl: './survey-content.scss',
  templateUrl: './survey-content.html',
})
export class SurveyContent implements OnInit {

  surveys: any[] = [];
  endingSoonSurveys: any[] = [];
  activeSurveys: any[] = [];
  pastSurveys: any[] = [];

  selectedSurveyType: 'active' | 'past' = 'active';

  constructor(private supabaseService: Supabase) {}

  async ngOnInit(): Promise<void> {
    try {
      this.surveys = await this.supabaseService.getSurveys();
      const now = new Date();
      
      this.activeSurveys = this.surveys.filter(survey =>!survey.EndsAt || new Date(survey.EndsAt) >= now);
      this.pastSurveys = this.surveys.filter(survey =>survey.EndsAt && new Date(survey.EndsAt) < now);

      this.endingSoonSurveys = this.activeSurveys.filter(survey => survey.EndsAt).sort((a, b) =>
        new Date(a.EndsAt).getTime() - new Date(b.EndsAt).getTime()
      ).slice(0, 3);

      console.log('Ending soon:', this.endingSoonSurveys);
      console.log('Active:', this.activeSurveys);
      console.log('Past:', this.pastSurveys);

    } catch (error) {
      console.error('Error loading surveys:', error);
    }
  }
}
