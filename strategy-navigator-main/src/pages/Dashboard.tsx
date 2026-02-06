import { MainLayout } from "@/components/layouts/MainLayout";
import { VisionHero } from "@/components/dashboard/VisionHero";
import { ValuesGrid } from "@/components/dashboard/ValuesGrid";
import { GlobalHealthChart } from "@/components/dashboard/GlobalHealthChart";

const Dashboard = () => {
  return (
    <MainLayout title="Dashboard">
      <div className="space-y-8">
        <VisionHero />
        <ValuesGrid />
        <GlobalHealthChart />
      </div>
    </MainLayout>
  );
};

export default Dashboard;
