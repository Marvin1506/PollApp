import { Component } from '@angular/core';
// FormGroup: Fasst mehrere Formularfelder zusammen.
// FormArray: Erstellt eine dynamische Liste von Formularfeldern.
// FormBuilder: Hilft uns dabei, FormGroups und FormArrays zu erstellen.
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
  constructor(private fb: FormBuilder, private supabaseService: Supabase){
    this.surveyForm = this.fb.group({
      name: [""],
      endDate: [""],
      category: [""],
      description:[""],
      questions: this.fb.array([]),
    });
    this.addQuestion();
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
    answersArray.removeAt(answerIndex);
  }

  removeQuestion(questionIndex: number) {
    this.questions.removeAt(questionIndex);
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

  async saveSurvey(): Promise<void> {
    // Wir holen die Werte aus unserem Formular.
    const formValue = this.surveyForm.value;
    // Wir erstellen das Objekt, das Supabase speichern soll.
    const surveyData = {Name: formValue.name, Category: this.selectedCategory, Description: formValue.description,
      EndsAt: new Date(formValue.endDate).toISOString(), Status: 'Published'
    };
    try {
      // Wir rufen unsere Methode im Supabase-Service auf.
      const savedSurvey = await this.supabaseService.createSurvey(surveyData);
      this.resetSurveyForm();
      console.log('Survey successfully saved:', savedSurvey);
    } catch (error) {
      console.error('Error saving survey:', error);
    }
  }
}
