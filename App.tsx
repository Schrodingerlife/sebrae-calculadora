import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ProjectionView } from './components/ProjectionView';
import { ExecutionView } from './components/ExecutionView';
import { CreditSimulatorView } from './components/CreditSimulatorView';
import { PartnerDashboardView } from './components/PartnerDashboardView';

export type View = 'dashboard' | 'projection' | 'execution' | 'credit' | 'partner';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView />;
      case 'projection':
        return <ProjectionView />;
      case 'execution':
        return <ExecutionView />;
      case 'credit':
        return <CreditSimulatorView />;
      case 'partner':
        return <PartnerDashboardView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 font-sans">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;