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

  async createSurvey(surveyData: {Name: string; Category: string; Description: string; EndsAt: string; Status: string;}) {
    const { data, error } = await this.supabase.from('Surveys').insert(surveyData).select().single();
    if (error) {
      throw error;
    }
    return data;
  }
}