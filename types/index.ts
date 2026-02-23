export interface PainPoint {
  id: string;
  user_id: string;
  title: string;
  severity: string; // or 'Critical' | 'Medium' | 'Low' if you use strict types
  categories: string[];
  created_at: string;
  eliminated: boolean;
  sort_order?: number;

  // Add these two optional properties to fix the error:
  eliminated_at?: string;
  elimination_note?: string;
}
