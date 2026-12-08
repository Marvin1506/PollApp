import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyView } from './survey-view';

/**
 * Unit tests for the SurveyView component.
*/
describe('SurveyView', () => {
  let component: SurveyView;
  let fixture: ComponentFixture<SurveyView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyView],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  /**
   * Checks whether the SurveyView component is created successfully.
  */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
