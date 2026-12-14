import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { SurveyView } from './pages/survey-view/survey-view';

/**
 * Defines the application routes and their corresponding components.
*/
export const routes: Routes = [
    { 
        path: '',
        component: Home,
    },
    {
        path: 'survey-view/:id',
        component: SurveyView,
    },
];
