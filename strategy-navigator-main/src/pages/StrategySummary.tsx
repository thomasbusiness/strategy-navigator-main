import { useState } from "react";
import { MainLayout } from "@/components/layouts/MainLayout";
import { useStrategy } from "@/contexts/StrategyContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Eye, Heart, Crosshair, Target, FolderKanban, TrendingUp, Calendar, Lightbulb, Shield, Users, Star, ChevronDown, ChevronRight, ChevronsUpDown } from "lucide-react";
import { format } from "date-fns";
import { StrategyAssistant } from "@/components/copilot/StrategyAssistant";
import { CopilotSettings } from "@/components/copilot/CopilotSettings";

const iconMap: Record<string, React.ElementType> = {
  Lightbulb,
  Shield,
  Users,
  Star,
};

const StrategySummary = () => {
  const { data, getObjectiveProgress, getFocusAreaProgress, getTeamMemberById } = useStrategy();
  
  // Track which focus areas and objectives are expanded
  const [expandedFocusAreas, setExpandedFocusAreas] = useState<Set<string>>(
    new Set(data.focusAreas.map(fa => fa.id))
  );
  const [expandedObjectives, setExpandedObjectives] = useState<Set<string>>(
    new Set(data.objectives.map(o => o.id))
  );

  const getIcon = (iconName: string) => {
    const IconComponent = iconMap[iconName];
    return IconComponent ? <IconComponent className="h-4 w-4" /> : <Star className="h-4 w-4" />;
  };

  const toggleFocusArea = (id: string) => {
    setExpandedFocusAreas(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const toggleObjective = (id: string) => {
    setExpandedObjectives(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    setExpandedFocusAreas(new Set(data.focusAreas.map(fa => fa.id)));
    setExpandedObjectives(new Set(data.objectives.map(o => o.id)));
  };

  const collapseAll = () => {
    setExpandedFocusAreas(new Set());
    setExpandedObjectives(new Set());
  };

  return (
    <MainLayout title="Strategy Summary">
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Vision Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Vision</h2>
          </div>
          <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <CardContent className="pt-6">
              <p className="text-lg italic text-foreground/90">
                "{data.vision?.content || "No vision statement defined yet."}"
              </p>
            </CardContent>
          </Card>
        </section>

        <Separator />

        {/* Values Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-semibold">Core Values</h2>
            <Badge variant="secondary">{data.values.length}</Badge>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.values.map((value) => (
              <Card key={value.id} className="text-center">
                <CardContent className="pt-6 space-y-2">
                  <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    {getIcon(value.icon)}
                  </div>
                  <h3 className="font-semibold">{value.title}</h3>
                  <p className="text-xs text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator />

        {/* Strategy Hierarchy */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crosshair className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Strategic Plan</h2>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={expandAll} className="gap-1">
                <ChevronsUpDown className="h-3 w-3" />
                Expand All
              </Button>
              <Button variant="outline" size="sm" onClick={collapseAll} className="gap-1">
                <ChevronsUpDown className="h-3 w-3" />
                Collapse All
              </Button>
            </div>
          </div>

          {data.focusAreas.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No focus areas defined yet.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {data.focusAreas.map((focusArea) => {
                const objectives = data.objectives.filter(o => o.focusAreaId === focusArea.id);
                const progress = getFocusAreaProgress(focusArea.id);
                const isExpanded = expandedFocusAreas.has(focusArea.id);

                return (
                  <Collapsible 
                    key={focusArea.id} 
                    open={isExpanded} 
                    onOpenChange={() => toggleFocusArea(focusArea.id)}
                  >
                    <Card className="overflow-hidden">
                      <CollapsibleTrigger asChild>
                        <CardHeader 
                          className="pb-3 cursor-pointer hover:bg-muted/50 transition-colors"
                          style={{ borderLeft: `4px solid ${focusArea.colorCode}` }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {isExpanded ? (
                                <ChevronDown className="h-5 w-5 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-muted-foreground" />
                              )}
                              <div>
                                <CardTitle className="text-lg flex items-center gap-2">
                                  <div 
                                    className="h-3 w-3 rounded-full" 
                                    style={{ backgroundColor: focusArea.colorCode }}
                                  />
                                  {focusArea.name}
                                  <Badge variant="secondary" className="text-xs">
                                    {objectives.length} objectives
                                  </Badge>
                                </CardTitle>
                                <p className="text-sm text-muted-foreground mt-1">{focusArea.description}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold">{progress}%</div>
                              <Progress value={progress} className="w-24 h-2 mt-1" />
                            </div>
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      
                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          {objectives.length === 0 ? (
                            <p className="text-sm text-muted-foreground py-2">No objectives linked.</p>
                          ) : (
                            <div className="space-y-3">
                              {objectives.map((objective) => {
                                const projects = data.projects.filter(p => p.objectiveId === objective.id);
                                const kpis = data.kpis.filter(k => k.objectiveId === objective.id);
                                const objProgress = getObjectiveProgress(objective.id);
                                const isObjExpanded = expandedObjectives.has(objective.id);
                                const hasChildren = projects.length > 0 || kpis.length > 0;

                                return (
                                  <Collapsible
                                    key={objective.id}
                                    open={isObjExpanded}
                                    onOpenChange={() => toggleObjective(objective.id)}
                                  >
                                    <div className="ml-4 pl-4 border-l-2 border-muted">
                                      <CollapsibleTrigger asChild>
                                        <div className={`flex items-start justify-between py-2 ${hasChildren ? 'cursor-pointer hover:bg-muted/30 rounded px-2 -mx-2' : ''}`}>
                                          <div className="flex items-start gap-2">
                                            {hasChildren ? (
                                              isObjExpanded ? (
                                                <ChevronDown className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                              ) : (
                                                <ChevronRight className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                              )
                                            ) : (
                                              <Target className="h-4 w-4 mt-0.5 text-muted-foreground" />
                                            )}
                                            <div>
                                              <p className="font-medium">
                                                {objective.verb} {objective.details}
                                              </p>
                                              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                                                <Calendar className="h-3 w-3" />
                                                <span>Due: {format(objective.deadline, "MMM d, yyyy")}</span>
                                                <Badge variant="outline" className="text-xs">
                                                  {objective.status}
                                                </Badge>
                                                {hasChildren && (
                                                  <span className="text-muted-foreground">
                                                    • {projects.length} projects, {kpis.length} KPIs
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          </div>
                                          <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium">{objProgress}%</span>
                                            <Progress value={objProgress} className="w-16 h-1.5" />
                                          </div>
                                        </div>
                                      </CollapsibleTrigger>

                                      <CollapsibleContent>
                                        {/* Projects */}
                                        {projects.length > 0 && (
                                          <div className="ml-6 space-y-1 mt-2">
                                            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                                              <FolderKanban className="h-3 w-3" />
                                              Projects ({projects.length})
                                            </p>
                                            <div className="grid gap-2 pl-4">
                                              {projects.map((project) => (
                                                <div 
                                                  key={project.id} 
                                                  className="flex items-center justify-between text-sm bg-muted/50 rounded px-3 py-2"
                                                >
                                                  <div>
                                                    <span>{project.title}</span>
                                                    <span className="text-xs text-muted-foreground ml-2">
                                                      ({getTeamMemberById(project.ownerId)?.name || "Unassigned"})
                                                    </span>
                                                  </div>
                                                  <div className="flex items-center gap-2">
                                                    <span className="text-xs">{project.progressPercentage}%</span>
                                                    <Progress value={project.progressPercentage} className="w-12 h-1" />
                                                  </div>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {/* KPIs */}
                                        {kpis.length > 0 && (
                                          <div className="ml-6 space-y-1 mt-2">
                                            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                                              <TrendingUp className="h-3 w-3" />
                                              KPIs ({kpis.length})
                                            </p>
                                            <div className="grid gap-2 pl-4">
                                              {kpis.map((kpi) => {
                                                const kpiProgress = Math.round((kpi.currentValue / kpi.targetValue) * 100);
                                                return (
                                                  <div 
                                                    key={kpi.id} 
                                                    className="flex items-center justify-between text-sm bg-muted/50 rounded px-3 py-2"
                                                  >
                                                    <span>{kpi.title}</span>
                                                    <div className="flex items-center gap-2">
                                                      <span className="text-xs">
                                                        {kpi.currentValue} / {kpi.targetValue} {kpi.unit}
                                                      </span>
                                                      <Progress value={kpiProgress} className="w-12 h-1" />
                                                    </div>
                                                  </div>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        )}
                                      </CollapsibleContent>
                                    </div>
                                  </Collapsible>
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
        </section>

        <Separator />

        {/* AI Strategy Assistant Section */}
        <section className="space-y-4">
          <div className="grid lg:grid-cols-2 gap-6">
            <StrategyAssistant />
            <CopilotSettings />
          </div>
        </section>
      </div>
    </MainLayout>
  );
};

export default StrategySummary;
