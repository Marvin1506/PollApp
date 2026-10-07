import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SurveyContent } from './survey-content';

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

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
