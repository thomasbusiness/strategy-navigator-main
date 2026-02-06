import { createContext, useContext, ReactNode } from 'react';
import { useStrategyData } from '@/hooks/useStrategyData';

type StrategyContextType = ReturnType<typeof useStrategyData>;

const StrategyContext = createContext<StrategyContextType | null>(null);

export function StrategyProvider({ children }: { children: ReactNode }) {
  const strategyData = useStrategyData();
  
  return (
    <StrategyContext.Provider value={strategyData}>
      {children}
    </StrategyContext.Provider>
  );
}

export function useStrategy() {
  const context = useContext(StrategyContext);
  if (!context) {
    throw new Error('useStrategy must be used within a StrategyProvider');
  }
  return context;
}
