import { RouterLink } from '@angular/router';
import { Component, OnInit, signal } from '@angular/core';
import { Supabase } from '../../services/supabase';

@Component({
  imports: [RouterLink],
  selector: 'app-survey-content',
  styleUrl: './survey-content.scss',
  templateUrl: './survey-content.html',
})
export class SurveyContent implements OnInit {

  surveys = signal<any[]>([]);
  endingSoonSurveys = signal<any[]>([]);
  activeSurveys = signal<any[]>([]);
  pastSurveys: any[] = [];

  selectedSurveyType: 'active' | 'past' = 'active';

  constructor(private supabaseService: Supabase) {}

  async ngOnInit(): Promise<void> {
    try {
      const surveys = await this.supabaseService.getSurveys();
      const now = new Date();
      this.endingSoonSurveys.set(surveys.filter(survey => survey.EndsAt && new Date(survey.EndsAt) > now)
        .sort((a, b) =>new Date(a.EndsAt).getTime() - new Date(b.EndsAt).getTime()).slice(0, 3)
      );
      console.log('Ending soon surveys:', this.endingSoonSurveys);
    } catch (error) {
      console.error('Error loading surveys:', error);
    }
  }

  getDeadlineText(endDate: string): string {
    const now = new Date().getTime();
    const end = new Date(endDate).getTime();
    const difference = end - now;
    const days = Math.ceil(difference / (1000 * 60 * 60 * 24));
    if (days === 1) {
      return 'Ends in 1 day';
    }
    return `Ends in ${days} days`;
  }
}
