import { useState, useEffect } from 'react';
import { INITIAL_TASKS, INITIAL_ACTIVITY } from '../data/mockData';

const STORAGE_KEY = 'didnt_app_state_v1';

const DEFAULT_STATE = {
  username: 'You (Chief Avoider)',
  xp: 1420,
  streak: 6,
  tasksAvoided: 14,
  tasksCompleted: 1,
  tasks: INITIAL_TASKS,
  activity: INITIAL_ACTIVITY,
};

export function useDidntStore() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_STATE, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to default state if localStorage is unavailable or corrupted
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const addTask = (title, category = 'Work', xp = 100) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    const newTask = {
      id: `task-${Date.now()}`,
      title: trimmed,
      category,
      xp: Number(xp) || 100,
      createdAt: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      activity: [
        {
          id: `act-${Date.now()}`,
          type: 'added',
          message: `Added "${trimmed}" to the ignore list`,
          xpDelta: 'Pending',
          timestamp: 'Just now',
        },
        ...prev.activity.slice(0, 14),
      ],
    }));
  };

  const avoidTask = (taskId) => {
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === taskId);
      if (!task) return prev;

      return {
        ...prev,
        xp: prev.xp + task.xp,
        streak: prev.streak + 1,
        tasksAvoided: prev.tasksAvoided + 1,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        activity: [
          {
            id: `act-${Date.now()}`,
            type: 'avoided',
            message: `Successfully avoided "${task.title}"`,
            xpDelta: `+${task.xp} XP`,
            timestamp: 'Just now',
          },
          ...prev.activity.slice(0, 14),
        ],
      };
    });
  };

  const completeTaskAccidentally = (taskId) => {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return null;

    setState((prev) => ({
      ...prev,
      xp: Math.max(0, prev.xp - 50),
      streak: 0,
      tasksCompleted: prev.tasksCompleted + 1,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
      activity: [
        {
          id: `act-${Date.now()}`,
          type: 'funeral',
          message: `Tragically completed "${task.title}"`,
          xpDelta: '-50 XP',
          timestamp: 'Just now',
        },
        ...prev.activity.slice(0, 14),
      ],
    }));

    return task;
  };

  const logExcuse = (category) => {
    setState((prev) => ({
      ...prev,
      activity: [
        {
          id: `act-${Date.now()}`,
          type: 'excuse',
          message: `Generated a ${category} excuse`,
          xpDelta: '+5 XP',
          timestamp: 'Just now',
        },
        ...prev.activity.slice(0, 14),
      ],
      xp: prev.xp + 5,
    }));
  };

  const updateUsername = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({ ...prev, username: trimmed }));
  };

  const resetDemoData = () => {
    setState(DEFAULT_STATE);
  };

  const totalHandled = state.tasksAvoided + state.tasksCompleted;
  const productivityPercentage =
    totalHandled === 0 ? 0 : Math.round((state.tasksCompleted / totalHandled) * 100);

  return {
    ...state,
    productivityPercentage,
    addTask,
    avoidTask,
    completeTaskAccidentally,
    logExcuse,
    updateUsername,
    resetDemoData,
  };
}
