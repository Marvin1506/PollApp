import { Component, EventEmitter, Output } from '@angular/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router} from '@angular/router';
import { Supabase } from '../../services/supabase';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})

/**
 * Component for creating and publishing surveys.
 * Manages dynamic questions, answer options, form validation,
 * and saving survey data to Supabase.
*/
export class CreateSurvey {

  /** Stores the complete survey form. */
  surveyForm: FormGroup;

  /**
   * Initializes the form and sets up the required validators
   * for the survey name, first question, and first two answers.
  */
  constructor(private fb: FormBuilder, private supabaseService: Supabase, private router: Router){
    this.surveyForm = this.fb.group({
      name: ["", [Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
      endDate: [this.getTomorrowDate()],
      category: [""],
      description:["", [Validators.maxLength(200), Validators.pattern(/\S/)]],
      questions: this.fb.array([]),
    });
    this.addQuestion();

    const firstQuestion = this.questions.at(0) as FormGroup;
    firstQuestion.get('questionText')?.setValidators(Validators.required);
    const firstAnswers = firstQuestion.get('answers') as FormArray;

    firstAnswers.at(0).setValidators(Validators.required);
    firstAnswers.at(1).setValidators(Validators.required);
    firstQuestion.get('questionText')?.updateValueAndValidity();
    firstAnswers.at(0).updateValueAndValidity();
    firstAnswers.at(1).updateValueAndValidity();
  }

  /** Emits an event when the survey creation view should close. */
  @Output() close = new EventEmitter<void>();

  /**
   * Provides access to the questions FormArray.
  */
  get questions(): FormArray {
    return this.surveyForm.get("questions") as FormArray;
  }

  /** Maximum number of questions allowed per survey. */
  maxQuestions: number = 6;

  /**
   * Adds a new question to the form if the maximum limit has not been reached.
  */
  addQuestion(): void {
    const currentQuestionCount = this.questions.length;
    if (currentQuestionCount >= this.maxQuestions) {
      return;
    }

    const newQuestion = this.createQuestion();
    this.questions.push(newQuestion);
  }

  /**
   * Creates a new question with two initial answer options.
   * Each question has its own FormGroup and can be managed independently.
  */
  createQuestion(): FormGroup {
    return this.fb.group({
      questionText: ["",[Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]],
      allowMultipleAnswers: [false],
      answers: this.fb.array([
        this.fb.control("",[Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]),
        this.fb.control("",[Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]),
      ])
    });
  }

  /**
   * Returns the answer options FormArray for a specific question.
   * @param questionIndex Index of the question.
  */
  getAnswers(questionIndex: number): FormArray {
    const question = this.questions.at(questionIndex) as FormGroup;
    const answers = question.get("answers") as FormArray;
    return answers;
  }

  /** Maximum number of answer options allowed per question. */
  maxAnswers: number = 6;

  /**
   * Adds a new answer option to the specified question
   * if the maximum limit has not been reached.
   * @param questionIndex Index of the question.
  */
  addAnswer(questionIndex: number): void {
    const answersArray = this.getAnswers(questionIndex);
    const currentAnswersCount = answersArray.length;
    if (currentAnswersCount >= this.maxAnswers) {
      return;
    }
    const newAnswer = this.fb.control("",[Validators.required, Validators.maxLength(100), Validators.pattern(/\S/)]);
    answersArray.push(newAnswer);
  }

  /**
   * Clears the first two answer options or removes additional options.
   * At least two answer options must remain per question.
   * @param questionIndex Index of the question.
   * @param answerIndex Index of the answer option.
  */
  removeAnswer(questionIndex: number, answerIndex: number): void {
    const answersArray = this.getAnswers(questionIndex);
    if (answerIndex < 2) {
        answersArray.at(answerIndex).reset('');
        return;
    }
    answersArray.removeAt(answerIndex);
  }

  /**
   * Clears the first question or removes any additional question.
   * At least one question must remain in the form.
   * @param questionIndex Index of the question.
  */
  removeQuestion(questionIndex: number): void {
    if (questionIndex === 0) {
        const firstQuestion = this.questions.at(0) as FormGroup;
        firstQuestion.get('questionText')?.reset('');
        return;
    }
    if (this.questions.length <= 1) {
        return;
    }
    this.questions.removeAt(questionIndex);
  }

  /**
   * Converts an answer index into a letter label (A, B, C, etc.).
   * @param index Index of the answer option.
  */
  getAnswerLabel(index: number): string {
    return String.fromCharCode(65 + index);
  }

  /**
   * Resets a specific form field.
   * @param fieldName Name of the form field.
  */
  clearField(fieldName: string): void {
    const formControl = this.surveyForm.get(fieldName);
    formControl?.reset("");
  }

  /** Controls the visibility of the category dropdown. */
  isCategoryDropdownOpen: boolean = false;

  /** Toggles the category dropdown. */
  toggleCategoryDropdown(): void {
    this.isCategoryDropdownOpen = !this.isCategoryDropdownOpen;
  }

  /** Stores the currently selected survey category. */
  selectedCategory: string = 'Choose category';

  /**
   * Selects a category and closes the dropdown.
   * @param category Selected category.
  */
  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.isCategoryDropdownOpen = false;
  }

  /**
   * Returns tomorrow's date in YYYY-MM-DD format for the date input.
  */
  getTomorrowDate(): string {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  /**
   * Resets the survey form fields and category selection
   * after a survey has been published.
  */
  resetSurveyForm(): void {
    this.clearField('name');
    this.surveyForm.get('endDate')?.setValue(this.getTomorrowDate());
    this.clearField('description');

    this.selectedCategory = 'Choose category';
    this.isCategoryDropdownOpen = false;
  }

  /** Controls whether the validation error message is displayed. */
  showValidationError = false;

  /**
   * Validates the survey form and marks all fields as touched
   * if validation fails.
   * @returns True if the form is valid, otherwise false.
  */
  validateSurvey(): boolean {
    if (this.surveyForm.invalid) {
      this.surveyForm.markAllAsTouched();
      this.showValidationError = true;
      return false;
    }
    this.showValidationError = false;
    return true;
  }

  /** Controls the published survey success animation. */
  showPublishedAnimation = false;

  /**
   * Validates the survey form before starting the saving process.
   * Retrieves the form values and prepares the survey data in the
   * format required by the Supabase database.
   *
   * First, the survey itself is saved to Supabase. The generated
   * survey ID is then passed to saveSurveyQuestions() to link all
   * questions to the newly created survey.
   *
   * After all questions and answer options have been saved
   * successfully, a confirmation animation is displayed and the
   * form is reset. Finally, the user is redirected to the home page
   * after a short delay.
   *
   * If an error occurs during the saving process, it is caught
   * and logged to the console.
  */
  async saveSurvey(): Promise<void> {
    if (!this.validateSurvey()) {return;}

    const formValue = this.surveyForm.value;
    const surveyData = {Name: formValue.name,Category: this.selectedCategory === 'Choose category'? 'All surveys': this.selectedCategory, Description: formValue.description, EndsAt: formValue.endDate? new Date(formValue.endDate).toISOString(): null, Status: 'Published'};

    try {
      const savedSurvey = await this.supabaseService.createSurvey(surveyData);
      await this.saveSurveyQuestions(formValue.questions, savedSurvey.id);
      this.showPublishedAnimation = true;
      this.resetSurveyForm();
      //setTimeout(() => {this.close.emit();}, 5000);

    } catch (error) {
      console.error('Error saving survey:', error);
    }
  }

  /**
   * Saves all questions belonging to a specific survey to Supabase.
   *
   * Iterates through the questions provided by the survey form
   * and prepares the corresponding database data for each question.
   * The survey ID is assigned to every question to establish the
   * relationship between the survey and its questions.
   *
   * After saving a question, its generated ID is used to pass
   * the associated answer options to saveAnswerOptions().
   *
   * This ensures that every question and its answer options
   * are correctly linked to the corresponding survey.
  */
  async saveSurveyQuestions(questions: any[], surveyId: number): Promise<void> {
    for (const question of questions) {
      const questionData = {
        survey_id: surveyId,
        question_text: question.questionText,
        allow_multiple_answers: question.allowMultipleAnswers
      };
      
      const savedQuestion = await this.supabaseService.createQuestion(questionData);
      await this.saveAnswerOptions(question.answers, savedQuestion.id);
    }
  }

  /**
   * Saves all valid answer options belonging to a specific question
   * to Supabase.
   *
   * First, empty answer fields are filtered out to prevent invalid
   * entries from being stored in the database. The remaining answers
   * are trimmed to remove leading and trailing whitespace and mapped
   * into objects containing the question ID and the answer text.
   *
   * If at least one valid answer option exists, all options are
   * inserted into the AnswerOptions table through the Supabase service.
  */
  async saveAnswerOptions(answers: string[], questionId: number): Promise<void> {
    const answerOptions = answers.filter((answer: string) => answer.trim() !== '')
      .map((answer: string) => ({
        question_id: questionId,
        option_text: answer.trim()
      }));

    if (answerOptions.length > 0) {
      await this.supabaseService.createAnswerOptions(answerOptions);
    }
  }
}
