import React from 'react';
import { Box, List, ListItem, ListItemText, Button, Typography, Paper } from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';

// Matches the DiaryResponse schema from the backend
interface DiaryEntry {
  id: number;
  date: string;
  title: string | null;
  content: string;
  tags: string | null;
  mood_emoji: string | null;
}

interface DiaryListProps {
  selectedDate: Date;
  diaries: DiaryEntry[];
  onSelectDiary: (diary: DiaryEntry) => void;
  onAddNew: () => void;
}

const DiaryList: React.FC<DiaryListProps> = ({ selectedDate, diaries, onSelectDiary, onAddNew }) => {
  return (
    <Paper elevation={3} sx={{ p: 2, mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6">
          Entries for {selectedDate.toLocaleDateString()}
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddCircleOutlineIcon />}
          onClick={onAddNew}
        >
          New Entry
        </Button>
      </Box>
      <List>
        {diaries.length > 0 ? (
          diaries.map((diary) => (
            <ListItem
              button
              key={diary.id}
              onClick={() => onSelectDiary(diary)}
              sx={{ border: '1px solid #ddd', borderRadius: '4px', mb: 1 }}
            >
              <ListItemText
                primary={diary.title || 'No Title'}
                secondary={diary.content.substring(0, 100) + (diary.content.length > 100 ? '...' : '')}
              />
            </ListItem>
          ))
        ) : (
          <Typography sx={{ textAlign: 'center', color: 'text.secondary', mt: 4 }}>
            No entries for this day.
          </Typography>
        )}
      </List>
    </Paper>
  );
};

export default DiaryList;
