import { MainLayout } from "@/components/layouts/MainLayout";
import { StrategyHierarchy } from "@/components/strategy/StrategyHierarchy";

const StrategyMap = () => {
  return (
    <MainLayout title="Strategy Map">
      <div className="space-y-6">
        <p className="text-muted-foreground">
          Explore your cascading strategy from Focus Areas to Objectives.
        </p>
        <StrategyHierarchy />
      </div>
    </MainLayout>
  );
};

export default StrategyMap;
