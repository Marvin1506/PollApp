import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateSurvey } from './create-survey';

/**
 * Unit tests for the CreateSurvey component.
*/
describe('CreateSurvey', () => {
  let component: CreateSurvey;
  let fixture: ComponentFixture<CreateSurvey>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateSurvey],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateSurvey);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  /**
   * Checks whether the CreateSurvey component is created successfully.
  */
  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
