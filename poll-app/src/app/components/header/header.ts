import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})

/**
 * Header component.
 * Provides the application navigation using Angular RouterLink.
*/
export class Header {}
