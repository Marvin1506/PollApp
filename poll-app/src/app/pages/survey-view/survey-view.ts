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
export class SurveyView implements OnInit {

  survey = signal<any | null>(null);
  answers = signal<any[]>([]);
  selectedAnswers = signal<Record<number, string[]>>({});

  constructor(private route: ActivatedRoute, private supabaseService: Supabase) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(async params => {
      const id = Number(params.get('id'));
      if (!id) return;
      try {
        const surveyData = await this.supabaseService.getSurveyById(id);
        this.survey.set(surveyData);
        const questionIds = surveyData.Questions.map((question: any) => question.id);
        const answerData = await this.supabaseService.getAnswersByQuestionIds(questionIds);
        this.answers.set(answerData);
        console.log('Loaded survey:', this.survey());

      } catch (error) {
        console.error('Error loading survey:', error);
      }
    });
  }

  getAnswerLabel(index: number): string {
    return String.fromCharCode(65 + index);
  }

  //description for code will be added here.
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
    console.log(this.selectedAnswers());
  }


  async submitSurvey(): Promise<void> {
    const selectedAnswers = this.selectedAnswers();
    const answersToInsert = Object.entries(selectedAnswers)
      .flatMap(([questionId, answers]) =>
        answers.map(answerText => ({
          question_id: Number(questionId),
          answer_text: answerText
        }))
      );
    console.log('Answers to insert:', answersToInsert);
    try {
      await this.supabaseService.submitAnswers(answersToInsert);
      console.log('Survey successfully submitted!');
    } catch (error) {
      console.error('Error submitting survey:', error);
    }
  }
}