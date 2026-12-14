import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})

/**
 * Root component of the application.
 * Provides the router outlet for displaying the active route.
*/
export class App {
  protected readonly title = signal('poll-app');
}
