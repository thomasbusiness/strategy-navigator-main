import { useState, useMemo } from "react";
import { Calendar, AlertCircle, CheckCircle2, Plus, Pencil, Trash2, ChevronDown, ChevronRight, Target, User, Search, Users, ChevronsUpDown, ChevronsDownUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useStrategy } from "@/contexts/StrategyContext";
import { format, differenceInDays } from "date-fns";
import { ProjectModal } from "@/components/modals/ProjectModal";
import { TeamMemberModal } from "@/components/modals/TeamMemberModal";
import { Project } from "@/types/strategy";

export function ProjectsView() {
  const { data, deleteProject, getTeamMemberById } = useStrategy();
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [teamMemberModalOpen, setTeamMemberModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [openObjectives, setOpenObjectives] = useState<Set<string>>(
    new Set(data.objectives.map(o => o.id))
  );

  const toggleObjective = (id: string) => {
    setOpenObjectives(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const getProjectStatus = (project: Project) => {
    const today = new Date();
    const daysUntilDeadline = differenceInDays(project.deadline, today);

    if (project.progressPercentage >= 100) {
      return { label: "Completed", color: "bg-primary/10 text-primary", icon: CheckCircle2 };
    }
    if (daysUntilDeadline < 0) {
      return { label: "Overdue", color: "bg-destructive/10 text-destructive", icon: AlertCircle };
    }
    if (daysUntilDeadline <= 7) {
      return { label: "At Risk", color: "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]", icon: AlertCircle };
    }
    return { label: "On Track", color: "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]", icon: CheckCircle2 };
  };

  const getFocusAreaForObjective = (objectiveId: string) => {
    const objective = data.objectives.find(o => o.id === objectiveId);
    if (!objective) return null;
    return data.focusAreas.find(fa => fa.id === objective.focusAreaId);
  };

  const handleAddProject = () => {
    setEditingProject(null);
    setProjectModalOpen(true);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setProjectModalOpen(true);
  };

  // Filter projects based on search query
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return data.projects;
    const query = searchQuery.toLowerCase();
    return data.projects.filter(p => {
      const owner = getTeamMemberById(p.ownerId);
      const ownerName = owner?.name?.toLowerCase() || "";
      return p.title.toLowerCase().includes(query) || ownerName.includes(query);
    });
  }, [data.projects, searchQuery, getTeamMemberById]);

  // Group filtered projects by objective
  const objectivesWithProjects = useMemo(() => {
    return data.objectives.map(objective => ({
      objective,
      projects: filteredProjects.filter(p => p.objectiveId === objective.id),
      focusArea: data.focusAreas.find(fa => fa.id === objective.focusAreaId),
    })).filter(item => item.projects.length > 0);
  }, [data.objectives, filteredProjects, data.focusAreas]);

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground">
            Track progress on all projects grouped by their strategic objectives.
          </p>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{filteredProjects.length} of {data.projects.length} Projects</Badge>
            <Button onClick={() => setTeamMemberModalOpen(true)} variant="outline" className="gap-2">
              <Users className="h-4 w-4" />
              Team
            </Button>
            <Button onClick={handleAddProject} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Project
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by title or owner..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpenObjectives(new Set(data.objectives.map(o => o.id)))}
              className="gap-1"
            >
              <ChevronsUpDown className="h-4 w-4" />
              Expand All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpenObjectives(new Set())}
              className="gap-1"
            >
              <ChevronsDownUp className="h-4 w-4" />
              Collapse All
            </Button>
          </div>
        </div>

        {objectivesWithProjects.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">
              {searchQuery ? "No projects match your search." : "No objectives with projects yet."}
            </p>
            {!searchQuery && (
              <Button onClick={handleAddProject} variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Create your first Project
              </Button>
            )}
          </Card>
        ) : (
          <div className="space-y-4">
            {objectivesWithProjects.map(({ objective, projects, focusArea }) => {
              const isOpen = openObjectives.has(objective.id);
              const totalProgress = projects.length > 0
                ? Math.round(projects.reduce((sum, p) => sum + p.progressPercentage, 0) / projects.length)
                : 0;

              return (
                <Collapsible key={objective.id} open={isOpen} onOpenChange={() => toggleObjective(objective.id)}>
                  <Card className="overflow-hidden">
                    <CollapsibleTrigger asChild>
                      <CardHeader 
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                        style={{ borderLeft: `4px solid ${focusArea?.colorCode || 'hsl(var(--primary))'}` }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {isOpen ? (
                              <ChevronDown className="h-5 w-5 text-muted-foreground" />
                            ) : (
                              <ChevronRight className="h-5 w-5 text-muted-foreground" />
                            )}
                            <Target className="h-5 w-5 text-muted-foreground" />
                            <div>
                              <CardTitle className="text-base">
                                {objective.verb} {objective.details}
                              </CardTitle>
                              {focusArea && (
                                <p className="text-xs text-muted-foreground mt-1">
                                  Focus Area: {focusArea.name}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <div className="text-sm font-medium">{totalProgress}%</div>
                              <div className="text-xs text-muted-foreground">{projects.length} projects</div>
                            </div>
                            <Progress value={totalProgress} className="w-24 h-2" />
                          </div>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <CardContent className="pt-0">
                        {projects.length === 0 ? (
                          <p className="text-sm text-muted-foreground py-4 text-center">
                            No projects linked to this objective.
                          </p>
                        ) : (
                          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 pt-4">
                            {projects.map((project) => {
                              const status = getProjectStatus(project);
                              const StatusIcon = status.icon;

                              return (
                                <Card key={project.id} className="transition-all hover:shadow-md group border-l-2" style={{ borderLeftColor: focusArea?.colorCode || 'hsl(var(--primary))' }}>
                                  <CardHeader className="pb-2">
                                    <div className="flex items-start justify-between">
                                      <div>
                                        <CardTitle className="text-sm font-semibold">{project.title}</CardTitle>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                          <User className="h-3 w-3" />
                                          <span>{getTeamMemberById(project.ownerId)?.name || "Unassigned"}</span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-1">
                                        <Badge variant="outline" className={`${status.color} text-xs`}>
                                          <StatusIcon className="h-3 w-3 mr-1" />
                                          {status.label}
                                        </Badge>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6"
                                            onClick={() => handleEditProject(project)}
                                          >
                                            <Pencil className="h-3 w-3" />
                                          </Button>
                                          <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                              <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive">
                                                <Trash2 className="h-3 w-3" />
                                              </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                              <AlertDialogHeader>
                                                <AlertDialogTitle>Delete Project</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                  Are you sure you want to delete "{project.title}"? This action cannot be undone.
                                                </AlertDialogDescription>
                                              </AlertDialogHeader>
                                              <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction
                                                  onClick={() => deleteProject(project.id)}
                                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
                                                  Delete
                                                </AlertDialogAction>
                                              </AlertDialogFooter>
                                            </AlertDialogContent>
                                          </AlertDialog>
                                        </div>
                                      </div>
                                    </div>
                                  </CardHeader>
                                  <CardContent className="space-y-3">
                                    <div className="space-y-1">
                                      <div className="flex items-center justify-between text-xs">
                                        <span className="text-muted-foreground">Progress</span>
                                        <span className="font-semibold">{project.progressPercentage}%</span>
                                      </div>
                                      <Progress 
                                        value={project.progressPercentage} 
                                        className="h-1.5"
                                      />
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                      <Calendar className="h-3 w-3" />
                                      <span>
                                        {format(project.startDate, "MMM d")} - {format(project.deadline, "MMM d, yyyy")}
                                      </span>
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })}
                          </div>
                        )}
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              );
            })}
          </div>
        )}
      </div>

      <ProjectModal
        open={projectModalOpen}
        onOpenChange={setProjectModalOpen}
        project={editingProject}
      />

      <TeamMemberModal
        open={teamMemberModalOpen}
        onOpenChange={setTeamMemberModalOpen}
      />
    </>
  );
}
