import { Component } from '@angular/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-create-survey',
  styleUrl: './create-survey.scss',
  templateUrl: './create-survey.html',
})
export class CreateSurvey {

  surveyForm: FormGroup;

  constructor(private fb: FormBuilder){
    this.surveyForm = this.fb.group({
      name: [""],
      endDate: [""],
      category: [""],
      description:[""],
      questions: this.fb.array([]),
    });
  }

  get questions(): FormArray {
    return this.surveyForm.get("questions") as FormArray;
  }

  // Erstellt eine neue Frage mit zwei Antwortmöglichkeiten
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

  // Fügt eine neue Frage hinzu
  addQuestion(): void {
    this.questions.push(this.createQuestion());
  }
}
