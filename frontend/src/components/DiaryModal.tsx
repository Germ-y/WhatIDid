import React, { useState, useEffect } from 'react';
import { Box, Modal, TextField, Button, Typography, Toolbar } from '@mui/material';

const style = {
  position: 'absolute' as 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  bgcolor: 'background.paper',
  border: '1px solid #ccc',
  borderRadius: '8px',
  boxShadow: 24,
  p: 4,
};

// This matches the DiaryResponse schema
export interface DiaryEntry {
  id: number;
  date: string;
  title: string | null;
  content: string;
  tags: string | null;
  mood_emoji: string | null;
}

// This matches the DiaryCreate/DiaryUpdate schemas
export type DiaryFormData = Omit<DiaryEntry, 'id'>;


interface DiaryModalProps {
  open: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  diary: DiaryEntry | null;
  onSave: (data: DiaryFormData) => void;
}

const DiaryModal: React.FC<DiaryModalProps> = ({ open, onClose, selectedDate, diary, onSave }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [moodEmoji, setMoodEmoji] = useState('');

  useEffect(() => {
    if (diary) {
      setTitle(diary.title || '');
      setContent(diary.content || '');
      setTags(diary.tags || '');
      setMoodEmoji(diary.mood_emoji || '');
    } else {
      // Reset form for new entry
      setTitle('');
      setContent('');
      setTags('');
      setMoodEmoji('');
    }
  }, [diary, open]); // Depend on `open` to reset when modal for a new entry is opened

  if (!selectedDate) return null;

  const handleSave = () => {
    onSave({
      date: selectedDate.toISOString().split('T')[0], // Format to YYYY-MM-DD
      title,
      content,
      tags,
      mood_emoji: moodEmoji,
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="diary-modal-title"
    >
      <Box sx={style}>
        <Typography id="diary-modal-title" variant="h6" component="h2">
          {selectedDate.toDateString()}
        </Typography>
        <Box component="form" noValidate autoComplete="off" sx={{ mt: 2 }}>
          <TextField
            fullWidth
            label="Title"
            variant="outlined"
            margin="normal"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <TextField
            fullWidth
            label="How was your day?"
            variant="outlined"
            margin="normal"
            multiline
            rows={8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <TextField
            fullWidth
            label="Tags (comma-separated)"
            variant="outlined"
            margin="normal"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          <TextField
            label="Mood Emoji"
            variant="outlined"
            margin="normal"
            sx={{ width: '150px' }}
            value={moodEmoji}
            onChange={(e) => setMoodEmoji(e.target.value)}
          />
          <Toolbar disableGutters sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}>
            <Button variant="outlined" onClick={onClose}>Cancel</Button>
            <Button variant="contained" onClick={handleSave}>Save</Button>
          </Toolbar>
        </Box>
      </Box>
    </Modal>
  );
};

export default DiaryModal;
