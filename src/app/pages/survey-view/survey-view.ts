import { Component, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { CreateSurvey } from '../../components/create-survey/create-survey';
import { Supabase } from '../../services/supabase';
import { DatePipe } from '@angular/common';

@Component({
  imports: [RouterLink, DatePipe, CreateSurvey],
  selector: 'app-survey-view',
  styleUrl: './survey-view.scss',
  templateUrl: './survey-view.html',
})

/**
 * Displays a single survey, handles answer selection and submission,
 * and calculates the survey results.
*/
export class SurveyView implements OnInit {

  // Signals storing the survey data, submitted answers, selected answers, recieved votes and calculated results.
  survey = signal<any | null>(null);
  answers = signal<any[]>([]);
  selectedAnswers = signal<Record<number, string[]>>({});
  results = signal<any[]>([]);
  showSubmissionSuccess = signal(false);
  hasVotes = signal(false);

  /**
   * Determines whether the survey has expired or been closed.
  */
  isPastSurvey = computed(() => {
    const currentSurvey = this.survey();

    if (!currentSurvey) return false;
    if (currentSurvey.Status !== 'Published') return true;
    if (!currentSurvey.EndsAt) return false;

    const endDate = new Date(currentSurvey.EndsAt);
    const today = new Date();

    endDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    return endDate <= today;
  });

  /**
   * Controls whether the survey creation component is visible.
  */
  showCreateSurvey = signal(false);

  /**
   * Opens the survey creation component.
  */
  openCreateSurvey(): void {
    this.showCreateSurvey.set(true);
  }

  /**
   * Closes the survey creation component.
  */
  closeCreateSurvey(): void {
    this.showCreateSurvey.set(false);
  }

  constructor(private route: ActivatedRoute, private supabaseService: Supabase, private router: Router,) {}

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
        this.hasSubmittedVote.set(this.hasAlreadyVoted(id));
        await this.loadSurveyResults();
        const questionIds = surveyData.Questions.map((question: any) => question.id);
        const answerData = await this.supabaseService.getAnswersByQuestionIds(questionIds);
        this.answers.set(answerData);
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

  /** Tracks whether the current user has successfully submitted the survey. */
  hasSubmittedVote = signal(false);

  /**
   * Tracks whether the survey submission is currently being processed.
  */
  isSubmitting = signal(false);

  /**
   * Validates and submits the selected survey answers.
  */
  async submitSurvey(): Promise<void> {
    if (!this.validateAnswers()) return;

    this.isSubmitting.set(true);

    try {
      await this.insertSurveyAnswers();
      this.markSurveyAsVoted();
      await this.loadSurveyResults();
    } catch (error) {
      console.error('Error submitting survey:', error);
    } finally {
      this.isSubmitting.set(false);
    }
  }

  /**
   * Converts selected answers and saves them to Supabase.
  */
  private async insertSurveyAnswers(): Promise<void> {
    const answers = this.selectedAnswers();
    const answersToInsert = Object.entries(answers).flatMap(
      ([questionId, values]) => values.map(answerText => ({
        question_id: Number(questionId),
        answer_text: answerText
      }))
    );

    await this.supabaseService.submitAnswers(answersToInsert);
  }

  /**
   * Updates the local vote status and displays the results.
  */
  private markSurveyAsVoted(): void {
    const surveyId = this.survey()?.id;
    if (surveyId) this.saveVotedSurvey(surveyId);

    this.hasSubmittedVote.set(true);
    this.showResults = true;
    this.showSubmissionSuccess.set(true);
  }

  /** Controls the visibility of the submission validation message. */
  showValidationError = false;

  /**
   * Checks whether at least one answer has been selected for every question.
   * @returns True if all questions have been answered, otherwise false.
  */
  validateAnswers(): boolean {
    const selectedAnswers = this.selectedAnswers();
    const allQuestionsAnswered = this.survey()?.Questions.every(
      (question: any) => (selectedAnswers[question.id]?.length ?? 0) > 0
    );

    this.showValidationError = !allQuestionsAnswered;
    return !!allQuestionsAnswered;
  }


  /**
   * Loads and calculates the results for the current survey.
  */
  async loadSurveyResults(): Promise<void> {
    const currentSurvey = this.survey();
    if (!currentSurvey) return;

    const questionIds = currentSurvey.Questions.map((q: any) => q.id);
    const answers = await this.supabaseService.getAnswersByQuestionIds(questionIds);
    this.hasVotes.set(answers.length > 0);

    this.results.set(
      currentSurvey.Questions.map((question: any) =>
        this.calculateQuestionResults(question, answers)
      )
    );
  }

  /**
   * Calculates answer counts and percentages for one question.
  */
  private calculateQuestionResults(question: any, answers: any[]): any {
    const questionAnswers = answers.filter(answer => answer.question_id === question.id);

    const options = question.AnswerOptions.map((option: any) => {
      const count = questionAnswers.filter(answer => answer.answer_text === option.option_text).length;
      return {
        answer_text: option.option_text,
        count,
        percentage: questionAnswers.length > 0? Math.round((count / questionAnswers.length) * 100): 0
      };
    });

    return {question_id: question.id,question_text: question.question_text,totalAnswers: questionAnswers.length,options};
  }

  showResults = true;

  toggleResults(): void {
    this.showResults = !this.showResults;
  }

  /**
   * Checks whether a specific question has no selected answer.
  */
  isQuestionInvalid(questionId: number): boolean {
    return this.showValidationError &&
    (this.selectedAnswers()[questionId]?.length ?? 0) === 0;
  }

  /**
   * Checks whether at least one answer has been selected.
  */
  hasAnySelectedAnswers = computed(() =>
    Object.values(this.selectedAnswers()).some(answers => answers.length > 0)
  );

  /**
    * Calculates the live results by adding local selections to the saved results.
  */
  liveResults = computed(() => {
    const selectedAnswers = this.hasSubmittedVote()? {}: this.selectedAnswers();
    return this.results().map(result => {
      const options = result.options.map((option: any) => {
        const localCount = selectedAnswers[result.question_id]?.filter(answer => answer === option.answer_text).length ?? 0;
        return {...option,count: option.count + localCount};
      });

      const totalAnswers = options.reduce((total: number, option: any) => total + option.count,0);

      return {...result,totalAnswers,options: options.map((option: any) => ({...option,percentage: totalAnswers > 0
        ? Math.round((option.count / totalAnswers) * 100): 0}))
      };
    });
  });

  /**
   * Stores a unique ID for the current browser.
  */
  private visitorId = this.getOrCreateVisitorId();

   /**
   * Retrieves the existing visitor ID or creates a new one.
   * @returns The unique visitor ID.
   */
  private getOrCreateVisitorId(): string {
    let visitorId = localStorage.getItem('visitorId');

    if (!visitorId) {
      visitorId = crypto.randomUUID();
      localStorage.setItem('visitorId', visitorId);
    }

    return visitorId;
  }

  /**
   * Retrieves all survey IDs that have already been voted on.
   * @returns An array of survey IDs.
   */
  private getVotedSurveys(): number[] {
    return JSON.parse(localStorage.getItem('votedSurveys') || '[]');
  }

  /**
   * Checks whether the current browser has already voted on a survey.
   * @param surveyId The ID of the survey.
   * @returns True if the survey has already been voted on.
  */
  private hasAlreadyVoted(surveyId: number): boolean {
    return this.getVotedSurveys().includes(surveyId);
  }

  /**
   * Saves a survey ID after a successful vote.
   * @param surveyId The ID of the completed survey.
  */
  private saveVotedSurvey(surveyId: number): void {
    const votedSurveys = this.getVotedSurveys();

    if (!votedSurveys.includes(surveyId)) {
      votedSurveys.push(surveyId);
      localStorage.setItem('votedSurveys', JSON.stringify(votedSurveys));
    }
  }
}