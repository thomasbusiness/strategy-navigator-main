import { useState } from "react";
import { TrendingUp, TrendingDown, Target, Plus, Pencil, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useStrategy } from "@/contexts/StrategyContext";
import { format } from "date-fns";
import { KPIModal } from "@/components/modals/KPIModal";
import { KPI } from "@/types/strategy";

export function KPIsView() {
  const { data, deleteKPI } = useStrategy();
  const [kpiModalOpen, setKpiModalOpen] = useState(false);
  const [editingKPI, setEditingKPI] = useState<KPI | null>(null);

  const getKPIStatus = (kpi: typeof data.kpis[0]) => {
    const percentageOfTarget = (kpi.currentValue / kpi.targetValue) * 100;
    const today = new Date();
    const isOverdue = today > kpi.deadline;

    if (percentageOfTarget >= 100) {
      return { label: "Target Met", color: "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]", trend: "up" };
    }
    if (isOverdue) {
      return { label: "Overdue", color: "bg-destructive/10 text-destructive", trend: "down" };
    }
    if (percentageOfTarget >= 70) {
      return { label: "On Track", color: "bg-[hsl(var(--success))]/10 text-[hsl(var(--success))]", trend: "up" };
    }
    if (percentageOfTarget >= 40) {
      return { label: "Needs Attention", color: "bg-[hsl(var(--warning))]/10 text-[hsl(var(--warning))]", trend: "down" };
    }
    return { label: "Behind", color: "bg-destructive/10 text-destructive", trend: "down" };
  };

  const getObjectiveTitle = (objectiveId: string) => {
    const objective = data.objectives.find(o => o.id === objectiveId);
    return objective ? `${objective.verb} ${objective.details}` : "Unknown Objective";
  };

  const handleAddKPI = () => {
    setEditingKPI(null);
    setKpiModalOpen(true);
  };

  const handleEditKPI = (kpi: KPI) => {
    setEditingKPI(kpi);
    setKpiModalOpen(true);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground">
            Monitor key performance indicators and their progress toward targets.
          </p>
          <div className="flex items-center gap-4">
            <Badge variant="secondary">{data.kpis.length} KPIs</Badge>
            <Button onClick={handleAddKPI} className="gap-2">
              <Plus className="h-4 w-4" />
              Add KPI
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.kpis.map((kpi) => {
            const status = getKPIStatus(kpi);
            const percentageOfTarget = Math.min(100, Math.round((kpi.currentValue / kpi.targetValue) * 100));
            const gap = kpi.targetValue - kpi.currentValue;

            return (
              <Card key={kpi.id} className="transition-all hover:shadow-md group">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-muted-foreground" />
                      <CardTitle className="text-base font-semibold">{kpi.title}</CardTitle>
                    </div>
                    <div className="flex items-center gap-1">
                      {status.trend === "up" ? (
                        <TrendingUp className="h-5 w-5 text-[hsl(var(--success))]" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-destructive" />
                      )}
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleEditKPI(kpi)}
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete KPI</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{kpi.title}"? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteKPI(kpi.id)}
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
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    {getObjectiveTitle(kpi.objectiveId)}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-3xl font-bold">
                        {kpi.currentValue}
                        <span className="text-lg text-muted-foreground ml-1">{kpi.unit}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Target: {kpi.targetValue} {kpi.unit}
                      </p>
                    </div>
                    <Badge variant="outline" className={status.color}>
                      {status.label}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <Progress value={percentageOfTarget} className="h-2" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{percentageOfTarget}% of target</span>
                      {gap > 0 && <span className="text-destructive">Gap: {gap} {kpi.unit}</span>}
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Due: {format(kpi.deadline, "MMM d, yyyy")}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <KPIModal
        open={kpiModalOpen}
        onOpenChange={setKpiModalOpen}
        kpi={editingKPI}
      />
    </>
  );
}
