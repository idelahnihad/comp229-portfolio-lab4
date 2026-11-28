import { useState } from 'react';
import { Alert, Box, Button, Container, Divider, Link, Paper, Typography } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import FormTextField from '../components/FormTextField';
import { useAuth } from '../context/AuthContext';
import { apiError } from '../api/client';

export default function SignInPage() {
  const { control, handleSubmit, formState: { isSubmitting } } = useForm({ defaultValues: { email: '', password: '' } });
  const [error, setError] = useState('');
  const { signin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function onSubmit(values) {
    setError('');
    try {
      await signin(values);
      navigate(location.state?.from || '/projects', { replace: true });
    } catch (requestError) {
      setError(apiError(requestError, 'Unable to sign in. Please check that the server is running.'));
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 5, md: 9 } }}>
      <Paper sx={{ p: { xs: 3, sm: 5 }, border: '1px solid #dce3df', boxShadow: '0 20px 50px rgba(23,40,43,.07)' }}>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 800 }}>WELCOME BACK</Typography>
        <Typography variant="h3" component="h1" sx={{ mt: 1 }}>Sign in</Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>Access the portfolio with your account credentials.</Typography>

        <Alert severity="info" sx={{ mb: 3 }}>
          <strong>Demo administrator</strong><br />
          Email: admin@nihadportfolio.com<br />
          Password: Admin123!
        </Alert>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormTextField
            name="email"
            label="Email address"
            type="email"
            autoComplete="email"
            control={control}
            rules={{ required: 'Email is required.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' } }}
          />
          <FormTextField
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            control={control}
            rules={{ required: 'Password is required.' }}
          />
          <Button type="submit" fullWidth size="large" variant="contained" disabled={isSubmitting} startIcon={<LoginIcon />} sx={{ mt: 1 }}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
        </Box>

        <Divider sx={{ my: 3 }} />
        <Typography align="center" color="text.secondary">
          Need a read-only account?{' '}
          <Link component={RouterLink} to="/signup" color="primary" sx={{ fontWeight: 700 }}>Create an account</Link>
        </Typography>
      </Paper>
    </Container>
  );
}
