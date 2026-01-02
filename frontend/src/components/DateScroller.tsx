import React from 'react';
import { Box, IconButton, Typography, Button } from '@mui/material';
import { ArrowBackIos, ArrowForwardIos } from '@mui/icons-material';
import { format, addDays, subDays, isSameDay } from 'date-fns';

interface DateScrollerProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
}

const DateScroller: React.FC<DateScrollerProps> = ({ selectedDate, onDateSelect }) => {
  const [currentDate, setCurrentDate] = React.useState(selectedDate);

  const handlePrevWeek = () => {
    setCurrentDate(subDays(currentDate, 7));
  };

  const handleNextWeek = () => {
    setCurrentDate(addDays(currentDate, 7));
  };

  const renderDays = () => {
    const days = [];
    const startDate = subDays(currentDate, 3); // Center the current day

    for (let i = 0; i < 7; i++) {
      const day = addDays(startDate, i);
      const isSelected = isSameDay(day, selectedDate);

      days.push(
        <Button
          key={i}
          variant={isSelected ? "contained" : "text"}
          onClick={() => onDateSelect(day)}
          sx={{
            flexDirection: 'column',
            minWidth: '50px',
            padding: '10px 5px',
            backgroundColor: isSelected ? 'primary.main' : 'transparent',
            color: isSelected ? 'primary.contrastText' : 'text.primary',
            '&:hover': {
                backgroundColor: isSelected ? 'primary.dark' : 'action.hover'
            }
          }}
        >
          <Typography variant="caption">{format(day, 'E')}</Typography>
          <Typography variant="h6">{format(day, 'd')}</Typography>
        </Button>
      );
    }
    return days;
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', p: 1 }}>
      <IconButton onClick={handlePrevWeek}>
        <ArrowBackIos />
      </IconButton>
      <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', margin: '0 10px' }}>
        {renderDays()}
      </Box>
      <IconButton onClick={handleNextWeek}>
        <ArrowForwardIos />
      </IconButton>
    </Box>
  );
};

export default DateScroller;
