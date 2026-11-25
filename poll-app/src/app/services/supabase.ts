import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environment/environment';

@Injectable({
  providedIn: 'root'
})

export class Supabase {
  private supabase: SupabaseClient;

  constructor() {
    this.supabase = createClient(
      environment.supabaseUrl,
      environment.supabaseKey
    );
  }

  getClient(): SupabaseClient {
    return this.supabase;
  }

  async createSurvey(surveyData: {Name: string; Category: string; Description: string; EndsAt: string | null; Status: string;}) {
    const { data, error } = await this.supabase.from('Surveys').insert(surveyData).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  async createQuestion(questionData: {survey_id: number; question_text: string; allow_multiple_answers: boolean;}) {
    const { data, error } = await this.supabase.from('Questions').insert(questionData).select().single();
    if (error) {
      throw error;
    }
    return data;
  }

  async createAnswerOptions(options: {question_id: number; option_text: string;}[]) {
    const { data, error } = await this.supabase.from('AnswerOptions').insert(options).select();
    if (error) {
      throw error;
    }
    return data;
  }

  async getSurveys() {
    const { data, error } = await this.supabase.from('Surveys').select('*').order('Created_at', { ascending: false });
    if (error) {
      throw error;
    }
    return data;
  }

  async getSurveyById(id: number) {
    const { data, error } = await this.supabase.from('Surveys').select(`*,Questions (*,AnswerOptions (*))`).eq('id', id).single();
    if (error) throw error;
    return data;
  }

  async getAnswersByQuestionIds(questionIds: number[]) {
    const { data, error } = await this.supabase.from('Answers').select('*').in('question_id', questionIds);
    if (error) throw error;
    return data;
  }

  async submitAnswers(answers: any[]) {
    const { data, error } = await this.supabase.from('Answers').insert(answers);
    if (error) throw error;
    return data;
  }
}