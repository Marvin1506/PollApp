import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environment/environment';

@Injectable({
  providedIn: 'root'
})

/**
 * Service responsible for handling communication
 * between the application and the Supabase backend.
 */
export class Supabase {
  private supabase: SupabaseClient;

  /**
   * Initializes the Supabase client using the
   * project URL and publishable key from the environment configuration.
  */
  constructor() {
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );
  }

  /**
   * Returns the initialized Supabase client.
  */
  getClient(): SupabaseClient {
    return this.supabase;
  }

  /**
   * Creates a new survey in the Surveys table.
   * Returns the inserted survey record.
  */
  async createSurvey(surveyData: {Name: string; Category: string; Description: string; EndsAt: string | null; Status: string;}) {
    const { data, error } = await this.supabase.from('Surveys').insert(surveyData).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  /**
   * Creates a new question linked to a survey.
   * Returns the inserted question record.
  */
  async createQuestion(questionData: {survey_id: number; question_text: string; allow_multiple_answers: boolean;}) {
    const { data, error } = await this.supabase.from('Questions').insert(questionData).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  /**
   * Creates multiple answer options linked to a question.
   * Returns the inserted answer option records.
  */
  async createAnswerOptions(options: {question_id: number; option_text: string;}[]) {
    const { data, error } = await this.supabase.from('AnswerOptions').insert(options).select();
    if (error) {
      throw error;
    }
    return data;
  }

  /**
   * Retrieves all surveys ordered by creation date,
   * with the newest surveys appearing first.
  */
  async getSurveys() {
    const { data, error } = await this.supabase.from('Surveys').select('*').order('Created_at', { ascending: false });
    if (error) {
      throw error;
    }
    return data;
  }

  /**
   * Retrieves a survey by its ID, including
   * its associated questions and answer options.
  */
  async getSurveyById(id: number) {
    const { data, error } = await this.supabase.from('Surveys').select(`*,Questions (*,AnswerOptions (*))`).eq('id', id).single();
    if (error) throw error;
    return data;
  }

  /**
   * Retrieves submitted answers for the specified question IDs.
  */
  async getAnswersByQuestionIds(questionIds: number[]) {
    const { data, error } = await this.supabase.from('Answers').select('*').in('question_id', questionIds);
    if (error) throw error;
    return data;
  }

  /**
   * Saves submitted answers to the Answers table.
  */
  async submitAnswers(answers: any[]) {
    const { data, error } = await this.supabase.from('Answers').insert(answers);
    if (error) throw error;
    return data;
  }
}