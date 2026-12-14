import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyContent } from './survey-content';

/**
 * Unit tests for the SurveyContent component.
*/
describe('SurveyContent', () => {
  let component: SurveyContent;
  let fixture: ComponentFixture<SurveyContent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SurveyContent],
    }).compileComponents();

    fixture = TestBed.createComponent(SurveyContent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  /**
   * Checks whether the SurveyContent component is created successfully.
  */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
