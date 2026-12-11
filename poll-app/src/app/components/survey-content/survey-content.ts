import { RouterLink } from '@angular/router';
import { Component, OnInit, signal, computed, HostListener } from '@angular/core';
import { Supabase } from '../../services/supabase';

@Component({
  imports: [RouterLink],
  selector: 'app-survey-content',
  styleUrl: './survey-content.scss',
  templateUrl: './survey-content.html',
})

/**
 * Displays and manages the survey content on the home page.
 * Loads surveys from Supabase and separates them into active,
 * ending soon, and past surveys.
*/
export class SurveyContent implements OnInit {

  // Signals storing the different survey collections.
  surveys = signal<any[]>([]);
  endingSoonSurveys = signal<any[]>([]);
  activeSurveys = signal<any[]>([]);
  pastSurveys = signal<any[]>([]);

  // Signals controlling the category dropdown and selected category.
  isCategoryDropdownOpen = signal(false);
  selectedCategory = signal('All surveys');

  // Stores the currently selected survey type.
  selectedSurveyType = signal<'active' | 'past'>('active');
  
  /**
   * Computes the surveys displayed based on the selected
   * survey type and category.
  */
  displayedSurveys = computed(() => {
    const surveys = this.selectedSurveyType() === 'active'? this.activeSurveys() : this.pastSurveys();
    const category = this.selectedCategory();
    if (category === 'All surveys') {
      return surveys;
    }
    return surveys.filter(survey => survey.Category === category);
  });

  constructor(private supabaseService: Supabase) {}

  /**
   * Loads all surveys from Supabase and separates them into
   * ending soon, active, and past surveys based on their end dates.
   * Selects the three active surveys with the nearest end dates.
   * Selects surveys that are still active or have no end date.
   * Selects expired surveys and sorts them by most recent end date.
  */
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


  /**
   * Calculates the remaining days until a survey ends.
   * Returns the deadline as a readable text.
  */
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

  /**
   * Calculates how many days have passed since a survey ended.
   * Returns the result as a readable text.
  */
  getPastDateText(endDate: string): string {
    const now = new Date().getTime();
    const end = new Date(endDate).getTime();
    const difference = now - end;
    const days = Math.floor(difference / (1000 * 60 * 60 * 24));

    if (days === 0) return 'Ended today';
    if (days === 1) return 'Ended 1 day ago';
    
    return `Ended ${days} days ago`;
  }

  /**
   * Changes the displayed survey type between active and past surveys.
  */
  changeSurveyType(type: 'active' | 'past'): void {
    this.selectedSurveyType.set(type);
  }

  /**
   * Toggles the visibility of the category dropdown.
  */
  toggleCategoryDropdown(): void {
    this.isCategoryDropdownOpen.update(value => !value);
  }

  /**
    * Closes the category dropdown when clicking outside of it.
  */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.survey-content__dropdown-icon-category-div')) {
      this.isCategoryDropdownOpen.set(false);
    }
  }

  /**
   * Updates the selected category and closes the dropdown.
  */
  selectCategory(category: string): void {
    this.selectedCategory.set(category);
    this.isCategoryDropdownOpen.set(false);
  }
}
