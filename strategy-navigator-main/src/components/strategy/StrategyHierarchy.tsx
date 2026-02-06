import { useState } from "react";
import { ChevronDown, ChevronRight, Target, Calendar, AlertCircle, Plus, Pencil, Trash2, Settings, ChevronsUpDown, Layers, Crosshair } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useStrategy } from "@/contexts/StrategyContext";
import { format } from "date-fns";
import { ObjectiveModal } from "@/components/modals/ObjectiveModal";
import { FocusAreaModal } from "@/components/modals/FocusAreaModal";
import { Objective, FocusArea } from "@/types/strategy";

export function StrategyHierarchy() {
  const { data, getObjectiveProgress, deleteFocusArea, deleteObjective } = useStrategy();
  const [openAreas, setOpenAreas] = useState<Set<string>>(new Set(data.focusAreas.map(fa => fa.id)));
  const [objectiveModalOpen, setObjectiveModalOpen] = useState(false);
  const [editingObjective, setEditingObjective] = useState<Objective | null>(null);
  const [focusAreaModalOpen, setFocusAreaModalOpen] = useState(false);
  const [editingFocusArea, setEditingFocusArea] = useState<FocusArea | null>(null);

  const toggleArea = (id: string) => {
    setOpenAreas(prev => {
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
    setOpenAreas(new Set(data.focusAreas.map(fa => fa.id)));
  };

  const collapseAll = () => {
    setOpenAreas(new Set());
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-[hsl(var(--success))]/10 text-[hsl(var(--success))] border-[hsl(var(--success))]/20';
      case 'completed': return 'bg-primary/10 text-primary border-primary/20';
      case 'draft': return 'bg-muted text-muted-foreground border-muted';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const isOverdue = (deadline: Date) => new Date() > deadline;

  const handleAddObjective = () => {
    setEditingObjective(null);
    setObjectiveModalOpen(true);
  };

  const handleEditObjective = (objective: Objective, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingObjective(objective);
    setObjectiveModalOpen(true);
  };

  const handleAddFocusArea = () => {
    setEditingFocusArea(null);
    setFocusAreaModalOpen(true);
  };

  const handleEditFocusArea = (focusArea: FocusArea, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingFocusArea(focusArea);
    setFocusAreaModalOpen(true);
  };

  return (
    <>
      <div className="space-y-4">
        <div className="flex justify-between gap-2">
          <div className="flex gap-2">
            <Button onClick={handleAddFocusArea} className="gap-2 bg-[hsl(var(--success))] hover:bg-[hsl(var(--success))]/90 text-white">
              <Layers className="h-4 w-4" />
              Add Focus Area
            </Button>
            <Button onClick={handleAddObjective} variant="default" className="gap-2">
              <Crosshair className="h-4 w-4" />
              Add Objective
            </Button>
          </div>
          <div className="flex gap-2">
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
            <p className="text-muted-foreground mb-4">No focus areas defined yet.</p>
            <Button onClick={handleAddFocusArea} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Create your first Focus Area
            </Button>
          </Card>
        ) : (
          data.focusAreas.map((focusArea) => {
            const objectives = data.objectives.filter(o => o.focusAreaId === focusArea.id);
            const isOpen = openAreas.has(focusArea.id);

            return (
              <Collapsible key={focusArea.id} open={isOpen} onOpenChange={() => toggleArea(focusArea.id)}>
                <Card className="overflow-hidden">
                  <CardHeader
                    className="cursor-pointer transition-colors hover:bg-muted/50 group"
                    style={{ borderLeft: `4px solid ${focusArea.colorCode}` }}
                  >
                    <div className="flex items-center justify-between">
                      <CollapsibleTrigger asChild>
                        <div className="flex items-center gap-3 flex-1">
                          {isOpen ? (
                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          )}
                          <div>
                            <CardTitle className="text-lg">{focusArea.name}</CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">{focusArea.description}</p>
                          </div>
                        </div>
                      </CollapsibleTrigger>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{objectives.length} Objectives</Badge>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => handleEditFocusArea(focusArea, e)}
                          >
                            <Settings className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 text-destructive"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Focus Area</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{focusArea.name}"? This will also delete all {objectives.length} objectives, their projects, and KPIs.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteFocusArea(focusArea.id)}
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

                  <CollapsibleContent>
                    <CardContent className="pt-0">
                      {objectives.length === 0 ? (
                        <p className="text-sm text-muted-foreground py-4 text-center">
                          No objectives defined for this focus area.
                        </p>
                      ) : (
                        <div className="space-y-3 pt-4">
                          {objectives.map((objective) => {
                            const progress = getObjectiveProgress(objective.id);
                            const overdue = objective.status === 'active' && isOverdue(objective.deadline);

                            return (
                              <div
                                key={objective.id}
                                className="rounded-lg border bg-card p-4 transition-all hover:shadow-sm group/obj"
                              >
                                <div className="flex items-start justify-between gap-4">
                                  <div className="flex items-start gap-3 flex-1">
                                    <Target className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                                    <div className="flex-1 space-y-2">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-medium">
                                          {objective.verb} {objective.details}
                                        </span>
                                        <Badge variant="outline" className={getStatusColor(objective.status)}>
                                          {objective.status}
                                        </Badge>
                                        {overdue && (
                                          <Badge variant="destructive" className="gap-1">
                                            <AlertCircle className="h-3 w-3" />
                                            Overdue
                                          </Badge>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                          <Calendar className="h-3 w-3" />
                                          {format(objective.startDate, "MMM d, yyyy")} - {format(objective.deadline, "MMM d, yyyy")}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Progress value={progress} className="h-2 flex-1" />
                                        <span className="text-xs font-medium w-10 text-right">{progress}%</span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex gap-1 opacity-0 group-hover/obj:opacity-100 transition-opacity">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                      onClick={(e) => handleEditObjective(objective, e)}
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                    <AlertDialog>
                                      <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </AlertDialogTrigger>
                                      <AlertDialogContent>
                                        <AlertDialogHeader>
                                          <AlertDialogTitle>Delete Objective</AlertDialogTitle>
                                          <AlertDialogDescription>
                                            Are you sure you want to delete this objective? This will also delete all linked projects and KPIs.
                                          </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                                          <AlertDialogAction
                                            onClick={() => deleteObjective(objective.id)}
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
                            );
                          })}
                        </div>
                      )}
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            );
          })
        )}
      </div>

      <ObjectiveModal
        open={objectiveModalOpen}
        onOpenChange={setObjectiveModalOpen}
        objective={editingObjective}
      />

      <FocusAreaModal
        open={focusAreaModalOpen}
        onOpenChange={setFocusAreaModalOpen}
        focusArea={editingFocusArea}
      />
    </>
  );
}
