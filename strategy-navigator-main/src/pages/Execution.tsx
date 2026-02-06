import { MainLayout } from "@/components/layouts/MainLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectsView } from "@/components/execution/ProjectsView";
import { KPIsView } from "@/components/execution/KPIsView";

const Execution = () => {
  return (
    <MainLayout title="Execution">
      <Tabs defaultValue="projects" className="space-y-6">
        <TabsList>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="kpis">KPIs</TabsTrigger>
        </TabsList>
        
        <TabsContent value="projects">
          <ProjectsView />
        </TabsContent>
        
        <TabsContent value="kpis">
          <KPIsView />
        </TabsContent>
      </Tabs>
    </MainLayout>
  );
};

export default Execution;
