import React, { useState, useEffect } from 'react';
import { ToastProvider } from './hooks/useToast';
import { HabitsProvider, useHabits } from './hooks/useHabits';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import HabitsManagementPage from './pages/HabitsManagementPage';
import ProgressHistoryPage from './pages/ProgressHistoryPage';
import AddEditHabitModal from './components/AddEditHabitModal';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import ToastContainer from './components/ToastNotification';

function MainAppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('habitnova-theme') || 'light';
  });

  // Modal states
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [habitToDelete, setHabitToDelete] = useState(null);

  const { createHabit, updateHabit, deleteHabit } = useHabits();

  // Handle Theme switching
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('habitnova-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleOpenAddModal = () => {
    setEditingHabit(null);
    setIsAddEditModalOpen(true);
  };

  const handleOpenEditModal = (habit) => {
    setEditingHabit(habit);
    setIsAddEditModalOpen(true);
  };

  const handleOpenDeleteModal = (habit) => {
    setHabitToDelete(habit);
    setIsDeleteModalOpen(true);
  };

  const handleSaveHabit = async (habitData) => {
    if (editingHabit) {
      await updateHabit(editingHabit.id, habitData);
    } else {
      await createHabit(habitData);
    }
  };

  const handleConfirmDelete = async () => {
    if (habitToDelete) {
      await deleteHabit(habitToDelete.id);
      setIsDeleteModalOpen(false);
      setHabitToDelete(null);
    }
  };

  return (
    <div className="app-layout">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAddModal={handleOpenAddModal}
        theme={theme}
        toggleTheme={toggleTheme}
      />

      {/* Main Page Content */}
      <main className="main-content">
        <div className="content-container">
          {activeTab === 'dashboard' && (
            <DashboardPage
              onOpenAddModal={handleOpenAddModal}
              onEditHabit={handleOpenEditModal}
              onDeleteHabit={handleOpenDeleteModal}
            />
          )}

          {activeTab === 'habits' && (
            <HabitsManagementPage
              onOpenAddModal={handleOpenAddModal}
              onEditHabit={handleOpenEditModal}
              onDeleteHabit={handleOpenDeleteModal}
            />
          )}

          {activeTab === 'history' && (
            <ProgressHistoryPage />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-container">
          <p className="footer-text">
            <strong>HabitNova</strong> — Full-Stack Habit & Daily Goal Tracker &bull; Powered by React, Express & SQLite
          </p>
          <div className="footer-links">
            <span className="footer-status-pill">● System Operational</span>
          </div>
        </div>
      </footer>

      {/* Modals & Toasts */}
      <AddEditHabitModal
        isOpen={isAddEditModalOpen}
        onClose={() => {
          setIsAddEditModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
        editingHabit={editingHabit}
      />

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setHabitToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
        habitName={habitToDelete?.name || ''}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <HabitsProvider>
        <MainAppContent />
      </HabitsProvider>
    </ToastProvider>
  );
}
