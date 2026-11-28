import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { AppBar, Avatar, Box, Button, Chip, Container, Divider, Toolbar, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Contacts', to: '/contacts' },
  { label: 'Education', to: '/education' },
  { label: 'Projects', to: '/projects' },
];

export default function Layout() {
  const { user, isAuthenticated, isAdmin, signout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleSignout() {
    signout();
    window.location.replace('/');
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" sx={{ background: '#132a2d', borderBottom: '1px solid rgba(255,255,255,.1)' }}>
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ minHeight: 76, gap: 1.5, flexWrap: 'wrap', py: 1 }}>
            <Button onClick={() => navigate('/')} sx={{ color: 'white', p: 0, mr: 'auto', textAlign: 'left' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Avatar sx={{ bgcolor: '#d8a65b', color: '#132a2d', fontWeight: 800 }}>NI</Avatar>
                <Box>
                  <Typography sx={{ fontWeight: 750, lineHeight: 1.15 }}>Nihad Idelah</Typography>
                  <Typography variant="caption" sx={{ color: '#b9cbca' }}>FULL-STACK PORTFOLIO</Typography>
                </Box>
              </Box>
            </Button>

            {isAuthenticated && navItems.map((item) => (
              <Button
                key={item.to}
                onClick={() => navigate(item.to)}
                sx={{
                  color: location.pathname === item.to ? '#fff' : '#b9cbca',
                  borderBottom: location.pathname === item.to ? '2px solid #d8a65b' : '2px solid transparent',
                  borderRadius: 0,
                  px: 1,
                }}
              >
                {item.label}
              </Button>
            ))}

            {isAuthenticated ? (
              <>
                <Chip
                  label={isAdmin ? 'Admin' : 'User'}
                  size="small"
                  sx={{ bgcolor: isAdmin ? '#d8a65b' : 'rgba(255,255,255,.12)', color: isAdmin ? '#132a2d' : '#fff', fontWeight: 700 }}
                />
                <Button color="inherit" onClick={handleSignout} startIcon={<LogoutIcon />} sx={{ color: '#b9cbca' }}>
                  Sign out
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" onClick={() => navigate('/signin')}>Sign in</Button>
                <Button variant="contained" onClick={() => navigate('/signup')} sx={{ bgcolor: '#d8a65b', color: '#132a2d' }}>
                  Create account
                </Button>
              </>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      <Box component="footer" sx={{ mt: 8, py: 3, borderTop: '1px solid #dce3df' }}>
        <Container maxWidth="xl" sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="body2" color="text.secondary">COMP 229 · Web Application Development · Assignment 4</Typography>
        </Container>
      </Box>
    </Box>
  );
}
