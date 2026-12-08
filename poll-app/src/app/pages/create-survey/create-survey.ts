import { Component } from '@angular/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Supabase } from '../../services/supabase';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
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
      name: ["", Validators.required],
      endDate: [""],
      category: [""],
      description:[""],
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
      questionText: [""],
      allowMultipleAnswers: [false],
      answers: this.fb.array([
        this.fb.control(""),
        this.fb.control(""),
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
    const newAnswer = this.fb.control("");
    answersArray.push(newAnswer);
  }

  /**
   * Removes an answer option from a question.
   * At least two answer options must remain.
   * @param questionIndex Index of the question.
   * @param answerIndex Index of the answer option.
  */
  removeAnswer(questionIndex: number, answerIndex: number) {
    const answersArray = this.getAnswers(questionIndex);
    if (answersArray.length <= 2) {
      return;
    }
    answersArray.removeAt(answerIndex);
  }

  /**
   * Removes a question from the form.
   * At least one question must remain.
   * @param questionIndex Index of the question to remove.
  */
  removeQuestion(questionIndex: number) {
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
   * Resets the survey form fields and category selection
   * after a survey has been published.
  */
  resetSurveyForm(): void {
    this.clearField('name');
    this.clearField('endDate');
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
   * Validates and saves the survey, its questions, and answer options
   * to Supabase. Navigates back to the home page after successful saving.
   * Complete description in function because of the complexity of the process.
  */
  async saveSurvey(): Promise<void> {
    if (!this.validateSurvey()) {
      return;
    }
    // Retrieve the values from the survey form.
    const formValue = this.surveyForm.value;

    // Prepare the survey data for Supabase.
    const surveyData = {Name: formValue.name, Category: this.selectedCategory === 'Choose category' ? 'All surveys'
      : this.selectedCategory, Description: formValue.description,EndsAt: new Date(formValue.endDate).toISOString(), Status: 'Published'
    };

    try {
    // 1. Save the survey and retrieve its generated ID.
    const savedSurvey = await this.supabaseService.createSurvey(surveyData);

    // 2. Loop through all questions in the form.
    for (const question of formValue.questions) {

      // Prepare the data for the current question.
      const questionData = {
        survey_id: savedSurvey.id,
        question_text: question.questionText,
        allow_multiple_answers: question.allowMultipleAnswers
      };

      // 3. Save the question and retrieve its generated ID.
      const savedQuestion = await this.supabaseService.createQuestion(questionData);

      // 4. Prepare the answer options and remove empty entries.
      const answerOptions = question.answers.filter((answer: string) => answer.trim() !== '').map((answer: string) => ({
        question_id: savedQuestion.id,
        option_text: answer.trim()
      }));

      // 5. Save the answer options if at least one exists.
      if (answerOptions.length > 0) {
        await this.supabaseService.createAnswerOptions(answerOptions);
      }
    }
    this.showPublishedAnimation = true;

    // 6. Reset the form after successful saving.
    this.resetSurveyForm();
    console.log('Survey successfully saved:');
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 5000);
    } catch (error) {
      console.error('Error saving survey:', error);
    }
  }
}
