import { Component, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Supabase } from '../../services/supabase';
import { DatePipe } from '@angular/common';

@Component({
  imports: [RouterLink, DatePipe],
  selector: 'app-survey-view',
  styleUrl: './survey-view.scss',
  templateUrl: './survey-view.html',
})

/**
 * Displays a single survey, handles answer selection and submission,
 * and calculates the survey results.
*/
export class SurveyView implements OnInit {

  // Signals storing the survey data, submitted answers, selected answers, and calculated results.
  survey = signal<any | null>(null);
  answers = signal<any[]>([]);
  selectedAnswers = signal<Record<number, string[]>>({});
  results = signal<any[]>([]);

  constructor(private route: ActivatedRoute, private supabaseService: Supabase) {}

  /**
   * Retrieves the survey ID from the route parameters.
   * Loads the corresponding survey, its results, and submitted answers.
  */
  ngOnInit(): void {
    this.route.paramMap.subscribe(async params => {
      const id = Number(params.get('id'));
      if (!id) return;
      try {
        const surveyData = await this.supabaseService.getSurveyById(id);
        this.survey.set(surveyData);
        await this.loadSurveyResults();
        const questionIds = surveyData.Questions.map((question: any) => question.id);
        const answerData = await this.supabaseService.getAnswersByQuestionIds(questionIds);
        this.answers.set(answerData);
        console.log('Loaded survey:', this.survey());

      } catch (error) {
        console.error('Error loading survey:', error);
      }
    });
  }

  /**
   * Converts an answer index into an alphabetical label (A, B, C, etc.).
  */
  getAnswerLabel(index: number): string {
    return String.fromCharCode(65 + index);
  }

  /**
   * Updates the selected answers for a question.
   * Supports both single-choice inputs and multiple-choice checkboxes.
  */
  onAnswerChange(questionId: number,answerText: string,event: Event): void {
    const input = event.target as HTMLInputElement;
    const currentAnswers = this.selectedAnswers();
    const questionAnswers = currentAnswers[questionId] ?? [];

    if (input.type === 'checkbox') {
      if (input.checked) {
        this.selectedAnswers.set({...currentAnswers, [questionId]: [...questionAnswers, answerText]});
      } else {
        this.selectedAnswers.set({...currentAnswers, [questionId]: questionAnswers.filter(answer => answer !== answerText)});
      }
    } else {
      this.selectedAnswers.set({...currentAnswers,[questionId]: [answerText]});
    }
  }


  /**
   * Collects the selected answers and submits them to Supabase.
   * Reloads the survey results after successful submission.
  */
  async submitSurvey(): Promise<void> {
    const selectedAnswers = this.selectedAnswers();
    const answersToInsert = Object.entries(selectedAnswers)
      .flatMap(([questionId, answers]) =>
        answers.map(answerText => ({
          question_id: Number(questionId),
          answer_text: answerText
        }))
      );
    try {
      await this.supabaseService.submitAnswers(answersToInsert);
      console.log('Survey successfully submitted!');
      await this.loadSurveyResults();
    } catch (error) {
      console.error('Error submitting survey:', error);
    }
  }

  /**
   * Loads all submitted answers and calculates the answer count
   * and percentage for each answer option of every question.
  */
  async loadSurveyResults(): Promise<void> {
    const currentSurvey = this.survey();
    if (!currentSurvey) return;

    const questionIds = currentSurvey.Questions.map((question: any) => question.id);
    const answers = await this.supabaseService.getAnswersByQuestionIds(questionIds);
    const calculatedResults = currentSurvey.Questions.map((question: any) => {

      const questionAnswers = answers.filter((answer: any) => answer.question_id === question.id);
      const totalAnswers = questionAnswers.length;
      const options = question.AnswerOptions.map((option: any) => {
        const count = questionAnswers.filter((answer: any) => answer.answer_text === option.option_text).length;
        const percentage = totalAnswers > 0 ? Math.round((count / totalAnswers) * 100): 0;
        return { answer_text: option.option_text, count, percentage};
      });
      return { question_id: question.id, question_text: question.question_text, totalAnswers, options};
    });

    this.results.set(calculatedResults);
    console.log('Survey results are calculated');
  }
}