import { Component } from '@angular/core';
// FormGroup: Fasst mehrere Formularfelder zusammen.
// FormArray: Erstellt eine dynamische Liste von Formularfeldern.
// FormBuilder: Hilft uns dabei, FormGroups und FormArrays zu erstellen.
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Supabase } from '../../services/supabase';

@Component({
  // ReactiveFormsModule benötigen wir später, um unser HTML mit dem Formular zu verbinden.
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})

export class CreateSurvey {

  // Hier speichern wir unser gesamtes Umfrageformular.
  // FormGroup fasst alle Formularfelder zusammen.
  surveyForm: FormGroup;

  // FormBuilder ist eine Angular-Hilfsklasse, mit der wir unser Formular erstellen.
  // Wir erstellen unser Hauptformular (surveyForm).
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

  // GETTER: Zugriff auf unser questions-FormArray. Helfer Funktion leichterer Zugriff auf question Array.
  get questions(): FormArray {
    return this.surveyForm.get("questions") as FormArray;
  }

  maxQuestions: number = 6;
  // Fügt eine neue Frage hinzu wenn der Benutzer auf "Weitere Frage hinzufügen" klickt.
  addQuestion(): void {
    const currentQuestionCount = this.questions.length;
    if (currentQuestionCount >= this.maxQuestions) {
      return;
    }

    const newQuestion = this.createQuestion();
    this.questions.push(newQuestion);
  }

  // Erstellt eine neue Frage mit zwei Antwortmöglichkeiten
  // Jede Frage bekommt ihre eigene FormGroup, dadurch können wir mehrere Fragen unabhängig voneinander verwalten.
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

  // Gibt uns das Antworten-FormArray einer bestimmten Frage zurück, questionIndex sagt uns, auf welche Frage wir zugreifen möchten.
  getAnswers(questionIndex: number): FormArray {
    const question = this.questions.at(questionIndex) as FormGroup;
    const answers = question.get("answers") as FormArray;
    return answers;
  }

  // Fügt einer bestimmten Frage eine weitere Antwort hinzu.
  maxAnswers: number = 6;
  addAnswer(questionIndex: number): void {
    const answersArray = this.getAnswers(questionIndex);
    const currentAnswersCount = answersArray.length;
    if (currentAnswersCount >= this.maxAnswers) {
      return;
    }
    const newAnswer = this.fb.control("");
    answersArray.push(newAnswer);
  }

  removeAnswer(questionIndex: number, answerIndex: number) {
    const answersArray = this.getAnswers(questionIndex);
    if (answersArray.length <= 2) {
      return;
    }
    answersArray.removeAt(answerIndex);
  }

  removeQuestion(questionIndex: number) {
    if (this.questions.length <= 1) {
      return;
    }
    this.questions.removeAt(questionIndex);
  }

  getAnswerLabel(index: number): string {
    return String.fromCharCode(65 + index);
  }

  clearField(fieldName: string): void {
    const formControl = this.surveyForm.get(fieldName);
    formControl?.reset("");
  }

  isCategoryDropdownOpen: boolean = false;
  toggleCategoryDropdown(): void {
    this.isCategoryDropdownOpen = !this.isCategoryDropdownOpen;
  }

  selectedCategory: string = 'Choose category';
  selectCategory(category: string): void {
    this.selectedCategory = category;
    this.isCategoryDropdownOpen = false;
  }

  resetSurveyForm(): void {
    this.clearField('name');
    this.clearField('endDate');
    this.clearField('description');

    this.selectedCategory = 'Choose category';
    this.isCategoryDropdownOpen = false;
  }

  showValidationError = false;
  validateSurvey(): boolean {
    if (this.surveyForm.invalid) {
      this.surveyForm.markAllAsTouched();
      this.showValidationError = true;
      return false;
    }
    this.showValidationError = false;
    return true;
  }

  showPublishedAnimation = false;
  async saveSurvey(): Promise<void> {
    if (!this.validateSurvey()) {
      return;
    }
    // Wir holen die Werte aus unserem Formular.
    const formValue = this.surveyForm.value;
    // Wir erstellen das Objekt, das Supabase speichern soll.
    const surveyData = {Name: formValue.name, Category: this.selectedCategory === 'Choose category' ? 'All surveys'
      : this.selectedCategory, Description: formValue.description,EndsAt: new Date(formValue.endDate).toISOString(), Status: 'Published'
    };
    try {
    // 1. Umfrage speichern und ihre ID zurückbekommen.
    const savedSurvey = await this.supabaseService.createSurvey(surveyData);
    // 2. Alle Fragen der Umfrage durchlaufen.
    for (const question of formValue.questions) {
      // Wir erstellen das Objekt für die jeweilige Frage.
      const questionData = {
        survey_id: savedSurvey.id,
        question_text: question.questionText,
        allow_multiple_answers: question.allowMultipleAnswers
      };
      // 3. Frage speichern und ihre ID zurückbekommen.
      const savedQuestion = await this.supabaseService.createQuestion(questionData);
      // 4. Antwortmöglichkeiten der aktuellen Frage vorbereiten.
      const answerOptions = question.answers.filter((answer: string) => answer.trim() !== '').map((answer: string) => ({
        question_id: savedQuestion.id,
        option_text: answer.trim()
      }));
      // 5. Antwortmöglichkeiten speichern.
      if (answerOptions.length > 0) {
        await this.supabaseService.createAnswerOptions(answerOptions);
      }
    }
    this.showPublishedAnimation = true;
    // 6. Formular nach erfolgreichem Speichern zurücksetzen.
    this.resetSurveyForm();
    console.log('Survey successfully saved:', savedSurvey);
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 5000);
    } catch (error) {
      console.error('Error saving survey:', error);
    }
  }
}
