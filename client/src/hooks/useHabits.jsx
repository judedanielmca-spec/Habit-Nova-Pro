import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useToast } from './useToast';

const HabitsContext = createContext(null);

export function getTodayDateString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function HabitsProvider({ children }) {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [habits, setHabits] = useState([]);
  const [summary, setSummary] = useState({
    totalHabits: 0,
    completedHabits: 0,
    pendingHabits: 0,
    completionPercentage: 0,
    weeklyProgress: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { success, error: showError } = useToast();

  const fetchDashboardData = useCallback(async (dateToFetch = selectedDate) => {
    try {
      setLoading(true);
      setError(null);

      const [habitsRes, summaryRes] = await Promise.all([
        api.getHabits(dateToFetch),
        api.getDashboardSummary(dateToFetch)
      ]);

      if (habitsRes && habitsRes.data) {
        setHabits(habitsRes.data);
      }
      if (summaryRes && summaryRes.data) {
        setSummary(summaryRes.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load habits');
      showError(err.message || 'Failed to connect to backend server');
    } finally {
      setLoading(false);
    }
  }, [selectedDate, showError]);

  useEffect(() => {
    fetchDashboardData(selectedDate);
  }, [selectedDate, fetchDashboardData]);

  // Toggle habit completion with optimistic update and rollback
  const toggleHabit = async (habitId) => {
    const previousHabits = [...habits];
    const previousSummary = { ...summary };

    // Find the habit to toggle
    const habitIndex = habits.findIndex(h => h.id === habitId);
    if (habitIndex === -1) return;

    const targetHabit = habits[habitIndex];
    const willBeCompleted = !targetHabit.completedToday;

    // Optimistically update habits
    const updatedHabits = [...habits];
    updatedHabits[habitIndex] = {
      ...targetHabit,
      completedToday: willBeCompleted,
      currentStreak: willBeCompleted 
        ? targetHabit.currentStreak + 1 
        : Math.max(0, targetHabit.currentStreak - 1),
      totalCompletions: willBeCompleted 
        ? targetHabit.totalCompletions + 1 
        : Math.max(0, targetHabit.totalCompletions - 1)
    };
    setHabits(updatedHabits);

    // Optimistically update summary metrics
    const newCompletedCount = updatedHabits.filter(h => h.completedToday).length;
    const newPendingCount = Math.max(0, updatedHabits.length - newCompletedCount);
    const newRate = updatedHabits.length > 0 
      ? Math.round((newCompletedCount / updatedHabits.length) * 100) 
      : 0;

    setSummary(prev => ({
      ...prev,
      completedHabits: newCompletedCount,
      pendingHabits: newPendingCount,
      completionPercentage: newRate
    }));

    try {
      const res = await api.toggleCompletion(habitId, selectedDate);
      if (res && res.data) {
        // Refetch summary in background to sync weekly progress accurately
        const updatedSummaryRes = await api.getDashboardSummary(selectedDate);
        if (updatedSummaryRes && updatedSummaryRes.data) {
          setSummary(updatedSummaryRes.data);
        }
        if (willBeCompleted) {
          success(`Awesome! Marked "${targetHabit.name}" as completed! 🔥`);
        } else {
          showError(`Unmarked "${targetHabit.name}"`);
        }
      }
    } catch (err) {
      // Rollback to previous state if request fails
      setHabits(previousHabits);
      setSummary(previousSummary);
      showError(err.message || 'Failed to update completion status. Rolling back.');
    }
  };

  const createHabit = async (habitData) => {
    try {
      const res = await api.createHabit(habitData);
      if (res && res.data) {
        success(`Habit "${res.data.name}" created successfully!`);
        await fetchDashboardData(selectedDate);
        return res.data;
      }
    } catch (err) {
      showError(err.message || 'Failed to create habit');
      throw err;
    }
  };

  const updateHabit = async (id, updates) => {
    try {
      const res = await api.updateHabit(id, updates);
      if (res && res.data) {
        success(`Habit "${res.data.name}" updated successfully!`);
        await fetchDashboardData(selectedDate);
        return res.data;
      }
    } catch (err) {
      showError(err.message || 'Failed to update habit');
      throw err;
    }
  };

  const deleteHabit = async (id) => {
    try {
      const habitToDelete = habits.find(h => h.id === id);
      await api.deleteHabit(id);
      success(`Habit "${habitToDelete ? habitToDelete.name : 'item'}" deleted.`);
      await fetchDashboardData(selectedDate);
    } catch (err) {
      showError(err.message || 'Failed to delete habit');
      throw err;
    }
  };

  return (
    <HabitsContext.Provider value={{
      habits,
      summary,
      loading,
      error,
      selectedDate,
      setSelectedDate,
      fetchDashboardData,
      toggleHabit,
      createHabit,
      updateHabit,
      deleteHabit
    }}>
      {children}
    </HabitsContext.Provider>
  );
}

export function useHabits() {
  const context = useContext(HabitsContext);
  if (!context) {
    throw new Error('useHabits must be used within a HabitsProvider');
  }
  return context;
}
