import { RouterLink } from '@angular/router';
import { Component, OnInit, signal, computed } from '@angular/core';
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
  pastSurveys = signal<any[]>([]);
  isCategoryDropdownOpen = signal(false);
  selectedCategory = signal('All surveys');

  selectedSurveyType = signal<'active' | 'past'>('active');
  
  displayedSurveys = computed(() => {
    const surveys = this.selectedSurveyType() === 'active'? this.activeSurveys() : this.pastSurveys();
    const category = this.selectedCategory();
    if (category === 'All surveys') {
      return surveys;
    }
    return surveys.filter(survey => survey.Category === category);
  });

  constructor(private supabaseService: Supabase) {}

  async ngOnInit(): Promise<void> {
    try {
      const surveys = await this.supabaseService.getSurveys();
      const now = new Date();

      this.endingSoonSurveys.set(
        surveys.filter(survey => survey.EndsAt && new Date(survey.EndsAt) > now).sort((a, b) =>
          new Date(a.EndsAt).getTime() - new Date(b.EndsAt).getTime()).slice(0, 3)
        );

      this.activeSurveys.set(
        surveys.filter(survey => !survey.EndsAt || new Date(survey.EndsAt) > now).sort((a, b) => {
          if (!a.EndsAt) return 1;
          if (!b.EndsAt) return -1;
          return new Date(a.EndsAt).getTime() - new Date(b.EndsAt).getTime();
        })
      );

      this.pastSurveys.set(surveys.filter(survey => survey.EndsAt && new Date(survey.EndsAt) <= now).sort((a, b) =>
          new Date(b.EndsAt).getTime() - new Date(a.EndsAt).getTime()
        )
      );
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

  getPastDateText(endDate: string): string {
    const now = new Date().getTime();
    const end = new Date(endDate).getTime();
    const difference = now - end;
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Ended today';
    if (days === 1) return 'Ended 1 day ago';
    
    return `Ended ${days} days ago`;
  }

  changeSurveyType(type: 'active' | 'past'): void {
    this.selectedSurveyType.set(type);
  }

  toggleCategoryDropdown(): void {
    this.isCategoryDropdownOpen.update(value => !value);
  }

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
    this.isCategoryDropdownOpen.set(false);
  }
}
