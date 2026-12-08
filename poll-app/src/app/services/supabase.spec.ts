import { TestBed } from '@angular/core/testing';
import { Supabase } from './supabase';

/**
 * Unit tests for the Supabase service.
*/
describe('Supabase', () => {
  let service: Supabase;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Supabase);
  });

  /**
   * Checks whether the Supabase service is created successfully.
  */
  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
