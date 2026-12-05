import { useState } from 'react';
import { useDidntStore } from './hooks/useDidntStore';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskManager from './components/TaskManager';
import ExcuseGenerator from './components/ExcuseGenerator';
import Leaderboard from './components/Leaderboard';
import ProductivityFuneral from './components/ProductivityFuneral';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [fallenTask, setFallenTask] = useState(null);

  const store = useDidntStore();

  const handleCompleteAccidentally = (taskId) => {
    const task = store.completeTaskAccidentally(taskId);
    if (task) {
      setFallenTask(task);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0b10] text-zinc-100">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        xp={store.xp}
        streak={store.streak}
        onReset={store.resetDemoData}
      />

      <main className="md:pl-64 pb-24 md:pb-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 sm:py-8">
          {activeTab === 'dashboard' && (
            <Dashboard
              tasksAvoided={store.tasksAvoided}
              xp={store.xp}
              streak={store.streak}
              productivityPercentage={store.productivityPercentage}
              activity={store.activity}
              tasks={store.tasks}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'tasks' && (
            <TaskManager
              tasks={store.tasks}
              onAddTask={store.addTask}
              onAvoidTask={store.avoidTask}
              onCompleteAccidentally={handleCompleteAccidentally}
            />
          )}

          {activeTab === 'excuses' && (
            <ExcuseGenerator onGenerate={store.logExcuse} />
          )}

          {activeTab === 'leaderboard' && (
            <Leaderboard
              username={store.username}
              xp={store.xp}
              streak={store.streak}
              onUpdateUsername={store.updateUsername}
            />
          )}
        </div>
      </main>

      <ProductivityFuneral
        fallenTask={fallenTask}
        onReturn={() => setFallenTask(null)}
      />
    </div>
  );
}
