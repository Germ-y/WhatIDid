import React from 'react';
import { Link } from 'react-router-dom';
import { Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Box, Divider, Typography, Button } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout'; // Import LogoutIcon
import { useAuth } from '../context/AuthContext'; // Import useAuth

const drawerWidth = 240;

const SideNav: React.FC = () => {
  const { user, logout } = useAuth(); // Get user and logout function from AuthContext

  const navItems = [
    { text: 'Calendar', icon: <CalendarMonthIcon />, path: '/' },
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
      }}
    >
      {/* <Toolbar /> Removed as it's now handled by App.tsx */}
      <Box sx={{ overflow: 'auto' }}>
        <List>
          {navItems.map((item) => (
            <ListItem key={item.text} disablePadding>
              <ListItemButton component={Link} to={item.path}>
                <ListItemIcon>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Divider />
        <Box sx={{ p: 2, textAlign: 'center' }}>
          {user && (
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Logged in as: {user.username}
            </Typography>
          )}
          <Button
            variant="outlined"
            color="secondary"
            fullWidth
            onClick={logout} // Call logout function
            startIcon={<LogoutIcon />}
          >
            Logout
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
};

export default SideNav;
