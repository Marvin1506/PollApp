import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { CreateSurvey } from './pages/create-survey/create-survey'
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
        path: 'create-survey',
        component: CreateSurvey,
    },
    {
        path: 'survey-view/:id',
        component: SurveyView,
    },
];
