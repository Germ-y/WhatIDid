import React, { useState, useEffect, useCallback } from 'react';
import { Box, Paper, Tabs, Tab } from '@mui/material';
import DateScroller from '../components/DateScroller';
import DiaryModal, { DiaryFormData } from '../components/DiaryModal';
import DiaryList from '../components/DiaryList';
import TodoList from '../components/TodoList';
import { apiClient, todoApi, Todo, DiaryEntry } from '../services/api'; // Import Todo and DiaryEntry from api.ts

const CalendarPage: React.FC = () => {
  const [date, setDate] = useState(new Date());
  const [tab, setTab] = useState(0); // 0 for Diary, 1 for To-Do

  // Diary State
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [selectedDayDiaries, setSelectedDayDiaries] = useState<DiaryEntry[]>([]);
  const [selectedDiary, setSelectedDiary] = useState<DiaryEntry | null>(null);
  const [isModalOpen, setModalOpen] = useState(false);

  // To-Do State
  const [todos, setTodos] = useState<Todo[]>([]);
  const [selectedDayTodos, setSelectedDayTodos] = useState<Todo[]>([]);

  const fetchDiaries = useCallback(async () => {
    try {
      const response = await apiClient.get<DiaryEntry[]>('/diaries/');
      setDiaries(response.data);
    } catch (error) {
      console.error("Failed to fetch diaries:", error);
    }
  }, []);

  const fetchTodos = useCallback(async () => {
    try {
      const fetchedTodos = await todoApi.getTodos(); // Fetch all todos
      setTodos(fetchedTodos);
    } catch (error) {
      console.error("Failed to fetch to-dos:", error);
    }
  }, []);

  // Fetch all data on component mount and on date change
  useEffect(() => {
    fetchDiaries();
    fetchTodos();
  }, [fetchDiaries, fetchTodos]); // Depend on memoized fetch functions

  // Filter entries whenever the main lists or selected date changes
  useEffect(() => {
    const dateStr = date.toDateString();
    const filteredDiaries = diaries.filter(d => new Date(d.date).toDateString() === dateStr);
    const filteredTodos = todos.filter(t => new Date(t.date).toDateString() === dateStr);
    setSelectedDayDiaries(filteredDiaries);
    setSelectedDayTodos(filteredTodos);
  }, [date, diaries, todos]);

  const handleDateSelect = (newDate: Date) => {
    setDate(newDate);
  };

  // --- Diary Handlers ---
  const handleDiaryModalClose = () => {
    setModalOpen(false);
    setSelectedDiary(null);
  };
  const handleSaveDiary = async (data: DiaryFormData) => {
    try {
      if (selectedDiary) {
        await apiClient.put(`/diaries/${selectedDiary.id}`, data);
      } else {
        await apiClient.post('/diaries/', { ...data, date: date.toISOString().split('T')[0] });
      }
      fetchDiaries();
      handleDiaryModalClose();
    } catch (error) {
      console.error("Failed to save diary entry:", error);
    }
  };
  const handleSelectDiary = (diary: DiaryEntry) => {
    setSelectedDiary(diary);
    setModalOpen(true);
  };
  const handleAddNewDiary = () => {
    setSelectedDiary(null);
    setModalOpen(true);
  };

  // --- To-Do Handlers (Real API calls) ---
  const handleAddTodo = async (content: string) => {
    try {
      await todoApi.createTodo(date, content);
      fetchTodos(); // Refresh after adding
    } catch (error) {
      console.error("Failed to add to-do:", error);
    }
  };
  const handleUpdateTodo = async (updatedTodo: Todo) => {
    try {
      await todoApi.updateTodo(updatedTodo);
      fetchTodos(); // Refresh after updating
    } catch (error) {
      console.error("Failed to update to-do:", error);
    }
  };
  const handleDeleteTodo = async (id: number) => {
    try {
      await todoApi.deleteTodo(id);
      fetchTodos(); // Refresh after deleting
    } catch (error) {
      console.error("Failed to delete to-do:", error);
    }
  };

  return (
    <Box sx={{ flexGrow: 1, p: { xs: 1, md: 3 } }}>
      <Paper elevation={2} sx={{ mb: 2, bgcolor: 'background.paper' }}>
        <DateScroller
          selectedDate={date}
          onDateSelect={handleDateSelect}
        />
      </Paper>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs value={tab} onChange={(e, newValue) => setTab(newValue)} centered>
          <Tab label="Diary" />
          <Tab label="To-Do List" />
        </Tabs>
      </Box>

      {tab === 0 && (
        <DiaryList
          selectedDate={date}
          diaries={selectedDayDiaries}
          onSelectDiary={handleSelectDiary}
          onAddNew={handleAddNewDiary}
        />
      )}
      {tab === 1 && (
        <TodoList
          selectedDate={date}
          todos={selectedDayTodos}
          onAddTodo={handleAddTodo}
          onUpdateTodo={handleUpdateTodo}
          onDeleteTodo={handleDeleteTodo}
        />
      )}

      <DiaryModal
        open={isModalOpen}
        onClose={handleDiaryModalClose}
        selectedDate={date}
        diary={selectedDiary}
        onSave={handleSaveDiary}
      />
    </Box>
  );
};

export default CalendarPage;