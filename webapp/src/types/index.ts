// Type definitions for TaskFlow AI

export interface Task {
  id: number;
  title: string;
  description: string | null;
  source_text: string | null;
  deadline: string | null;
  category: 'Dev' | 'SEO' | 'Marketing' | 'Autre';
  owner_id: number | null;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_at: string;
  updated_at: string;
  owner_name?: string;
  owner_email?: string;
  team_name?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  team_id: number | null;
  created_at: string;
  team_name?: string;
}

export interface Team {
  id: number;
  name: string;
  created_at: string;
  member_count?: number;
}

export interface Reminder {
  id: number;
  task_id: number;
  text: string;
  status: 'pending' | 'sent';
  created_at: string;
  sent_at: string | null;
  task_title?: string;
  owner_name?: string;
}

export interface ExtractedTask {
  title: string;
  description: string;
  deadline: string | null;
  category: 'Dev' | 'SEO' | 'Marketing' | 'Autre';
  owner: string | null;
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface AIAnalysisResult {
  tasks: ExtractedTask[];
  source_text: string;
}

export interface DashboardStats {
  total_tasks: number;
  pending_tasks: number;
  in_progress_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  tasks_by_category: {
    Dev: number;
    SEO: number;
    Marketing: number;
    Autre: number;
  };
  recent_tasks: Task[];
}

export type Bindings = {
  DB: D1Database;
  AI: Ai;
};
