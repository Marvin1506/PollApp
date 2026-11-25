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
}