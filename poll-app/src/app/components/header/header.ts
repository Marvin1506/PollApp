import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})

/**
 * Header component.
 * Provides the application navigation using Angular RouterLink.
*/
export class Header {
  /** Emits an event when the user wants to create a survey. */
  @Output() createSurvey = new EventEmitter<void>();
}
