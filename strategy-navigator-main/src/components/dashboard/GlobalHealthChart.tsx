import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useStrategy } from "@/contexts/StrategyContext";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

export function GlobalHealthChart() {
  const { data, getFocusAreaProgress } = useStrategy();

  const chartData = data.focusAreas.map((fa) => ({
    name: fa.name,
    progress: getFocusAreaProgress(fa.id),
    color: fa.colorCode,
  }));

  const overallProgress = chartData.length > 0
    ? Math.round(chartData.reduce((sum, d) => sum + d.progress, 0) / chartData.length)
    : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold">Global Health</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Overall Progress:</span>
          <span className="text-lg font-bold text-primary">{overallProgress}%</span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Progress by Focus Area</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                  <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value: number) => [`${value}%`, "Progress"]}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "var(--radius)",
                    }}
                  />
                  <Bar dataKey="progress" radius={[0, 4, 4, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Focus Areas Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {chartData.map((area) => (
              <div key={area.name} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{area.name}</span>
                  <span className="text-muted-foreground">{area.progress}%</span>
                </div>
                <Progress 
                  value={area.progress} 
                  className="h-2"
                  style={{ 
                    '--progress-background': area.color 
                  } as React.CSSProperties}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
