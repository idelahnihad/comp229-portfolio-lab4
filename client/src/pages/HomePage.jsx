import { Box, Button, Card, Chip, Container, Grid, Paper, Stack, Typography } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import StorageOutlinedIcon from '@mui/icons-material/StorageOutlined';
import VpnKeyOutlinedIcon from '@mui/icons-material/VpnKeyOutlined';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: <VpnKeyOutlinedIcon />,
    title: 'Secure authentication',
    text: 'JWT sessions, hashed passwords, protected routes, and a dedicated signup and signin flow.',
  },
  {
    icon: <AdminPanelSettingsOutlinedIcon />,
    title: 'Role-based CRUD',
    text: 'Administrators manage every record while standard users retain read-only portfolio access.',
  },
  {
    icon: <StorageOutlinedIcon />,
    title: 'Persistent data',
    text: 'React forms consume Express APIs and store contacts, qualifications, and projects in MongoDB.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Box sx={{ bgcolor: '#132a2d', color: '#fff', position: 'relative', overflow: 'hidden' }}>
        <Box sx={{ position: 'absolute', width: 520, height: 520, borderRadius: '50%', border: '1px solid rgba(216,166,91,.22)', right: -140, top: -210 }} />
        <Box sx={{ position: 'absolute', width: 340, height: 340, borderRadius: '50%', border: '1px solid rgba(216,166,91,.16)', right: -40, top: -120 }} />
        <Container maxWidth="xl" sx={{ py: { xs: 7, md: 11 }, position: 'relative' }}>
          <Grid container spacing={6} alignItems="center">
            <Grid item xs={12} md={8}>
              <Chip label="COMP 229 · ASSIGNMENT 4" sx={{ bgcolor: 'rgba(216,166,91,.14)', color: '#edc384', fontWeight: 750, mb: 3 }} />
              <Typography variant="h1" sx={{ fontSize: { xs: '3rem', md: '5.2rem' }, lineHeight: 0.98, maxWidth: 850 }}>
                Nihad Idelah
              </Typography>
              <Typography sx={{ color: '#d8a65b', fontWeight: 650, fontSize: { xs: '1.35rem', md: '1.75rem' }, mt: 2.5 }}>
                Full-Stack Web Application Developer
              </Typography>
              <Typography sx={{ color: '#bfd0cf', fontSize: '1.08rem', lineHeight: 1.8, maxWidth: 690, mt: 2.5 }}>
                A complete MERN portfolio demonstrating API integration, authentication, controlled forms, state management, and database-backed CRUD operations.
              </Typography>
              <Typography sx={{ color: '#bfd0cf', lineHeight: 1.7, maxWidth: 690, mt: 2 }}>
                This release adds automated checks for sign-in, viewer permissions, and project updates. The portfolio loads its forms when you open them, so the Home page needs less JavaScript.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 4 }}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate(isAuthenticated ? '/projects' : '/signin')}
                  sx={{ bgcolor: '#d8a65b', color: '#132a2d', px: 3, '&:hover': { bgcolor: '#edc384' } }}
                >
                  {isAuthenticated ? 'Open portfolio' : 'Sign in to portfolio'}
                </Button>
                {!isAuthenticated && (
                  <Button variant="outlined" size="large" onClick={() => navigate('/signup')} sx={{ color: '#fff', borderColor: '#637c7d', px: 3 }}>
                    Create a user account
                  </Button>
                )}
              </Stack>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 3.5, bgcolor: 'rgba(255,255,255,.06)', color: '#fff', border: '1px solid rgba(255,255,255,.13)', backdropFilter: 'blur(10px)' }}>
                <Typography variant="overline" sx={{ color: '#d8a65b', fontWeight: 800 }}>STUDENT PROFILE</Typography>
                <Box sx={{ mt: 2, display: 'grid', gap: 2 }}>
                  <Box><Typography variant="caption" sx={{ color: '#9fb5b4' }}>NAME</Typography><Typography sx={{ fontWeight: 650 }}>Nihad Idelah</Typography></Box>
                  <Box><Typography variant="caption" sx={{ color: '#9fb5b4' }}>APPLICATION STACK</Typography><Typography sx={{ fontWeight: 650 }}>MongoDB · Express · React · Node.js</Typography></Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="xl" sx={{ py: { xs: 6, md: 9 } }}>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 800, letterSpacing: '.12em' }}>APPLICATION CAPABILITIES</Typography>
        <Typography variant="h3" component="h2" sx={{ mt: 1, mb: 4 }}>One connected full-stack system</Typography>
        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={feature.title}>
              <Card sx={{ p: 3.5, height: '100%', border: '1px solid #dce3df', position: 'relative', overflow: 'hidden' }}>
                <Typography sx={{ position: 'absolute', right: 20, top: 8, fontSize: '4.5rem', fontWeight: 800, color: '#f0f3f0' }}>0{index + 1}</Typography>
                <Box sx={{ color: 'primary.main', position: 'relative', '& svg': { fontSize: 34 } }}>{feature.icon}</Box>
                <Typography variant="h5" sx={{ mt: 3, mb: 1.5, position: 'relative' }}>{feature.title}</Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 1.75, position: 'relative' }}>{feature.text}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </>
  );
}
