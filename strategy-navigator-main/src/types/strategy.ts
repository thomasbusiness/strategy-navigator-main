// Strategic Performance Manager Types

export interface Vision {
  id: string;
  content: string;
  createdAt: Date;
}

export interface Value {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface FocusArea {
  id: string;
  name: string;
  description: string;
  colorCode: string;
}

export interface Objective {
  id: string;
  focusAreaId: string;
  verb: string;
  details: string;
  startDate: Date;
  deadline: Date;
  status: 'draft' | 'active' | 'completed';
}

export interface TeamMember {
  id: string;
  name: string;
  email?: string;
  role?: string;
}

export interface Project {
  id: string;
  objectiveId: string;
  title: string;
  ownerId: string;
  startDate: Date;
  deadline: Date;
  progressPercentage: number;
}

export interface KPI {
  id: string;
  objectiveId: string;
  title: string;
  metricName: string;
  unit: string;
  targetValue: number;
  currentValue: number;
  deadline: Date;
}

export interface StrategyData {
  vision: Vision | null;
  values: Value[];
  focusAreas: FocusArea[];
  objectives: Objective[];
  teamMembers: TeamMember[];
  projects: Project[];
  kpis: KPI[];
}
