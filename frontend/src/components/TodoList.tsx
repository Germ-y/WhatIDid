import React, { useState } from 'react';
import { Box, List, ListItem, ListItemText, Checkbox, IconButton, TextField, Button, Paper, Typography } from '@mui/material';
import { Delete as DeleteIcon, Add as AddIcon } from '@mui/icons-material';
import { Todo } from '../services/api'; // Import Todo from api.ts

interface TodoListProps {
  todos: Todo[];
  onAddTodo: (content: string) => void;
  onUpdateTodo: (todo: Todo) => void;
  onDeleteTodo: (id: number) => void;
}

const TodoList: React.FC<TodoListProps> = ({ todos, onAddTodo, onUpdateTodo, onDeleteTodo }) => {
  const [newTodoContent, setNewTodoContent] = useState('');

  const handleAdd = () => {
    if (newTodoContent.trim()) {
      onAddTodo(newTodoContent.trim());
      setNewTodoContent('');
    }
  };

  const handleToggleComplete = (todo: Todo) => {
    onUpdateTodo({ ...todo, completed: !todo.completed });
  };

  return (
    <Paper elevation={3} sx={{ p: 2, mt: 2 }}>
      <Typography variant="h6" sx={{ mb: 2 }}>To-Do List</Typography>
      <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
        <TextField
          fullWidth
          label="New to-do item"
          variant="outlined"
          size="small"
          value={newTodoContent}
          onChange={(e) => setNewTodoContent(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
        />
        <Button variant="contained" onClick={handleAdd} sx={{ minWidth: 'auto', p: '8px' }}>
          <AddIcon />
        </Button>
      </Box>
      <List>
        {todos.length > 0 ? (
          todos.map((todo) => (
            <ListItem
              key={todo.id}
              secondaryAction={
                <IconButton edge="end" aria-label="delete" onClick={() => onDeleteTodo(todo.id)}>
                  <DeleteIcon />
                </IconButton>
              }
              sx={{
                textDecoration: todo.completed ? 'line-through' : 'none',
                color: todo.completed ? 'text.secondary' : 'text.primary',
                p: 0,
              }}
            >
              <Checkbox
                edge="start"
                checked={todo.completed}
                tabIndex={-1}
                disableRipple
                onClick={() => handleToggleComplete(todo)}
              />
              <ListItemText primary={todo.content} />
            </ListItem>
          ))
        ) : (
          <Typography sx={{ textAlign: 'center', color: 'text.secondary', mt: 4 }}>
            No to-do items for this day.
          </Typography>
        )}
      </List>
    </Paper>
  );
};

export default TodoList;
