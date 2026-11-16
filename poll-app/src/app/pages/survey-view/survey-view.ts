import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-survey-view',
  styleUrl: './survey-view.scss',
  templateUrl: './survey-view.html',
})
export class SurveyView {
  answerIsChecked: boolean = false;
  answerChecked() {
    if (this.answerIsChecked === false){
      this.answerIsChecked = true;
    } else {
      this.answerIsChecked = false;
    }
  }
}
