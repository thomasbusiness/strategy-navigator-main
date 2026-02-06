import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { StrategyProvider } from "@/contexts/StrategyContext";
import Dashboard from "./pages/Dashboard";
import StrategyMap from "./pages/StrategyMap";
import Execution from "./pages/Execution";
import StrategySummary from "./pages/StrategySummary";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <StrategyProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/strategy-map" element={<StrategyMap />} />
            <Route path="/execution" element={<Execution />} />
            <Route path="/summary" element={<StrategySummary />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </StrategyProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
