import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import theme from './theme'
import './index.css'
import App from './App.tsx'
import { AuthProvider } from './context/AuthContext' // Import AuthProvider
import { BrowserRouter as Router } from 'react-router-dom' // Import BrowserRouter

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router> {/* Wrap everything with Router */}
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider> {/* Wrap App with AuthProvider */}
          <App />
        </AuthProvider>
      </ThemeProvider>
    </Router>
  </StrictMode>,
)
