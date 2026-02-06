import { useState, useEffect, useCallback } from 'react';
import { StrategyData, Vision, Value, FocusArea, Objective, Project, KPI, TeamMember } from '@/types/strategy';

const STORAGE_KEY = 'strategy-performance-data';

const generateId = () => crypto.randomUUID();

const defaultTeamMembers: TeamMember[] = [
  { id: "tm-1", name: "Sarah Chen", email: "sarah.chen@example.com", role: "Product Manager" },
  { id: "tm-2", name: "Miguel Rodriguez", email: "miguel.r@example.com", role: "Sales Director" },
  { id: "tm-3", name: "James Wilson", email: "james.w@example.com", role: "Marketing Lead" },
  { id: "tm-4", name: "Emily Davis", email: "emily.d@example.com", role: "Operations Manager" },
  { id: "tm-5", name: "Alex Thompson", email: "alex.t@example.com", role: "CX Lead" },
  { id: "tm-6", name: "Lisa Park", email: "lisa.p@example.com", role: "R&D Lead" },
];

const defaultData: StrategyData = {
  vision: {
    id: generateId(),
    content: "To be the leading innovator in sustainable solutions, empowering communities and businesses to thrive in harmony with our planet.",
    createdAt: new Date(),
  },
  values: [
    { id: generateId(), title: "Innovation", description: "Continuously pushing boundaries to create breakthrough solutions", icon: "Lightbulb" },
    { id: generateId(), title: "Integrity", description: "Acting with honesty and transparency in all our dealings", icon: "Shield" },
    { id: generateId(), title: "Collaboration", description: "Working together to achieve extraordinary results", icon: "Users" },
    { id: generateId(), title: "Excellence", description: "Striving for the highest quality in everything we do", icon: "Star" },
  ],
  focusAreas: [
    { id: "fa-1", name: "Market Expansion", description: "Grow market presence and reach new customer segments", colorCode: "hsl(221, 83%, 53%)" },
    { id: "fa-2", name: "Operational Excellence", description: "Optimize processes and improve efficiency", colorCode: "hsl(142, 71%, 45%)" },
    { id: "fa-3", name: "Customer Success", description: "Enhance customer satisfaction and retention", colorCode: "hsl(262, 83%, 58%)" },
    { id: "fa-4", name: "Innovation & Growth", description: "Drive product innovation and R&D initiatives", colorCode: "hsl(25, 95%, 53%)" },
  ],
  objectives: [
    { id: "obj-1", focusAreaId: "fa-1", verb: "Expand", details: "into 3 new international markets", startDate: new Date('2024-01-01'), deadline: new Date('2024-12-31'), status: 'active' },
    { id: "obj-2", focusAreaId: "fa-1", verb: "Increase", details: "market share by 15% in core segments", startDate: new Date('2024-01-01'), deadline: new Date('2024-06-30'), status: 'active' },
    { id: "obj-3", focusAreaId: "fa-2", verb: "Reduce", details: "operational costs by 20%", startDate: new Date('2024-02-01'), deadline: new Date('2024-09-30'), status: 'active' },
    { id: "obj-4", focusAreaId: "fa-3", verb: "Achieve", details: "95% customer satisfaction score", startDate: new Date('2024-01-01'), deadline: new Date('2024-12-31'), status: 'active' },
    { id: "obj-5", focusAreaId: "fa-4", verb: "Launch", details: "2 new product lines", startDate: new Date('2024-03-01'), deadline: new Date('2024-10-31'), status: 'draft' },
  ],
  teamMembers: defaultTeamMembers,
  projects: [
    { id: "proj-1", objectiveId: "obj-1", title: "APAC Market Entry", ownerId: "tm-1", startDate: new Date('2024-01-15'), deadline: new Date('2024-06-30'), progressPercentage: 65 },
    { id: "proj-2", objectiveId: "obj-1", title: "LATAM Partnership Program", ownerId: "tm-2", startDate: new Date('2024-02-01'), deadline: new Date('2024-08-31'), progressPercentage: 40 },
    { id: "proj-3", objectiveId: "obj-2", title: "Enterprise Sales Campaign", ownerId: "tm-3", startDate: new Date('2024-01-01'), deadline: new Date('2024-05-31'), progressPercentage: 80 },
    { id: "proj-4", objectiveId: "obj-3", title: "Process Automation Initiative", ownerId: "tm-4", startDate: new Date('2024-02-15'), deadline: new Date('2024-07-31'), progressPercentage: 55 },
    { id: "proj-5", objectiveId: "obj-4", title: "Customer Experience Redesign", ownerId: "tm-5", startDate: new Date('2024-01-01'), deadline: new Date('2024-09-30'), progressPercentage: 70 },
    { id: "proj-6", objectiveId: "obj-5", title: "Product Alpha Development", ownerId: "tm-6", startDate: new Date('2024-03-01'), deadline: new Date('2024-08-31'), progressPercentage: 25 },
  ],
  kpis: [
    { id: "kpi-1", objectiveId: "obj-1", title: "New Markets Entered", metricName: "Markets", unit: "count", targetValue: 3, currentValue: 1, deadline: new Date('2024-12-31') },
    { id: "kpi-2", objectiveId: "obj-2", title: "Market Share Growth", metricName: "Share", unit: "%", targetValue: 15, currentValue: 8, deadline: new Date('2024-06-30') },
    { id: "kpi-3", objectiveId: "obj-3", title: "Cost Reduction", metricName: "Savings", unit: "%", targetValue: 20, currentValue: 12, deadline: new Date('2024-09-30') },
    { id: "kpi-4", objectiveId: "obj-4", title: "CSAT Score", metricName: "Satisfaction", unit: "%", targetValue: 95, currentValue: 88, deadline: new Date('2024-12-31') },
    { id: "kpi-5", objectiveId: "obj-5", title: "Products Launched", metricName: "Products", unit: "count", targetValue: 2, currentValue: 0, deadline: new Date('2024-10-31') },
  ],
};

const parseStoredData = (stored: string): StrategyData => {
  const parsed = JSON.parse(stored);
  return {
    ...parsed,
    vision: parsed.vision ? { ...parsed.vision, createdAt: new Date(parsed.vision.createdAt) } : null,
    teamMembers: parsed.teamMembers || defaultTeamMembers,
    objectives: parsed.objectives.map((o: Objective) => ({
      ...o,
      startDate: new Date(o.startDate),
      deadline: new Date(o.deadline),
    })),
    projects: parsed.projects.map((p: Project) => ({
      ...p,
      ownerId: p.ownerId || "tm-1", // fallback for old data
      startDate: new Date(p.startDate),
      deadline: new Date(p.deadline),
    })),
    kpis: parsed.kpis.map((k: KPI) => ({
      ...k,
      deadline: new Date(k.deadline),
    })),
  };
};

export function useStrategyData() {
  const [data, setData] = useState<StrategyData>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return parseStoredData(stored);
      } catch {
        return defaultData;
      }
    }
    return defaultData;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  // Vision
  const updateVision = useCallback((content: string) => {
    setData(prev => ({
      ...prev,
      vision: prev.vision 
        ? { ...prev.vision, content }
        : { id: generateId(), content, createdAt: new Date() }
    }));
  }, []);

  // Values
  const addValue = useCallback((value: Omit<Value, 'id'>) => {
    setData(prev => ({
      ...prev,
      values: [...prev.values, { ...value, id: generateId() }]
    }));
  }, []);

  const updateValue = useCallback((id: string, updates: Partial<Value>) => {
    setData(prev => ({
      ...prev,
      values: prev.values.map(v => v.id === id ? { ...v, ...updates } : v)
    }));
  }, []);

  const deleteValue = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      values: prev.values.filter(v => v.id !== id)
    }));
  }, []);

  // Focus Areas
  const addFocusArea = useCallback((focusArea: Omit<FocusArea, 'id'>) => {
    setData(prev => ({
      ...prev,
      focusAreas: [...prev.focusAreas, { ...focusArea, id: generateId() }]
    }));
  }, []);

  const updateFocusArea = useCallback((id: string, updates: Partial<FocusArea>) => {
    setData(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.map(fa => fa.id === id ? { ...fa, ...updates } : fa)
    }));
  }, []);

  const deleteFocusArea = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      focusAreas: prev.focusAreas.filter(fa => fa.id !== id),
      objectives: prev.objectives.filter(o => o.focusAreaId !== id)
    }));
  }, []);

  // Objectives
  const addObjective = useCallback((objective: Omit<Objective, 'id'>) => {
    setData(prev => ({
      ...prev,
      objectives: [...prev.objectives, { ...objective, id: generateId() }]
    }));
  }, []);

  const updateObjective = useCallback((id: string, updates: Partial<Objective>) => {
    setData(prev => ({
      ...prev,
      objectives: prev.objectives.map(o => o.id === id ? { ...o, ...updates } : o)
    }));
  }, []);

  const deleteObjective = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      objectives: prev.objectives.filter(o => o.id !== id),
      projects: prev.projects.filter(p => p.objectiveId !== id),
      kpis: prev.kpis.filter(k => k.objectiveId !== id)
    }));
  }, []);

  // Projects
  const addProject = useCallback((project: Omit<Project, 'id'>) => {
    setData(prev => ({
      ...prev,
      projects: [...prev.projects, { ...project, id: generateId() }]
    }));
  }, []);

  const updateProject = useCallback((id: string, updates: Partial<Project>) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  }, []);

  const deleteProject = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id)
    }));
  }, []);

  // KPIs
  const addKPI = useCallback((kpi: Omit<KPI, 'id'>) => {
    setData(prev => ({
      ...prev,
      kpis: [...prev.kpis, { ...kpi, id: generateId() }]
    }));
  }, []);

  const updateKPI = useCallback((id: string, updates: Partial<KPI>) => {
    setData(prev => ({
      ...prev,
      kpis: prev.kpis.map(k => k.id === id ? { ...k, ...updates } : k)
    }));
  }, []);

  const deleteKPI = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      kpis: prev.kpis.filter(k => k.id !== id)
    }));
  }, []);

  // Team Members
  const addTeamMember = useCallback((member: Omit<TeamMember, 'id'>) => {
    setData(prev => ({
      ...prev,
      teamMembers: [...prev.teamMembers, { ...member, id: generateId() }]
    }));
  }, []);

  const updateTeamMember = useCallback((id: string, updates: Partial<TeamMember>) => {
    setData(prev => ({
      ...prev,
      teamMembers: prev.teamMembers.map(m => m.id === id ? { ...m, ...updates } : m)
    }));
  }, []);

  const deleteTeamMember = useCallback((id: string) => {
    setData(prev => ({
      ...prev,
      teamMembers: prev.teamMembers.filter(m => m.id !== id)
    }));
  }, []);

  // Computed: Objective progress based on project averages
  const getObjectiveProgress = useCallback((objectiveId: string): number => {
    const relatedProjects = data.projects.filter(p => p.objectiveId === objectiveId);
    if (relatedProjects.length === 0) return 0;
    return Math.round(
      relatedProjects.reduce((sum, p) => sum + p.progressPercentage, 0) / relatedProjects.length
    );
  }, [data.projects]);

  // Computed: Focus Area progress
  const getFocusAreaProgress = useCallback((focusAreaId: string): number => {
    const relatedObjectives = data.objectives.filter(o => o.focusAreaId === focusAreaId);
    if (relatedObjectives.length === 0) return 0;
    const totalProgress = relatedObjectives.reduce((sum, o) => sum + getObjectiveProgress(o.id), 0);
    return Math.round(totalProgress / relatedObjectives.length);
  }, [data.objectives, getObjectiveProgress]);

  // Helper: Get team member by ID
  const getTeamMemberById = useCallback((id: string): TeamMember | undefined => {
    return data.teamMembers.find(m => m.id === id);
  }, [data.teamMembers]);

  return {
    data,
    updateVision,
    addValue,
    updateValue,
    deleteValue,
    addFocusArea,
    updateFocusArea,
    deleteFocusArea,
    addObjective,
    updateObjective,
    deleteObjective,
    addProject,
    updateProject,
    deleteProject,
    addKPI,
    updateKPI,
    deleteKPI,
    addTeamMember,
    updateTeamMember,
    deleteTeamMember,
    getObjectiveProgress,
    getFocusAreaProgress,
    getTeamMemberById,
  };
}
