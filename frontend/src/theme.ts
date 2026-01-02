import { createTheme } from '@mui/material/styles';

// A custom theme for this app
const theme = createTheme({
  palette: {
    primary: {
      main: '#FFB6C1', // Pastel Pink
    },
    secondary: {
      main: '#19857b',
    },
    error: {
      main: '#FF0000', // Red
    },
    background: {
      default: '#FFF0F5', // Light Pastel Pink background (LavenderBlush)
    },
  },
});

export default theme;