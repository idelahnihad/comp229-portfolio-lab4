import { useState } from 'react';
import { Alert, Box, Button, Container, Divider, Link, Paper, Typography } from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import { useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { apiError } from '../api/client';
import FormTextField from '../components/FormTextField';
import { useAuth } from '../context/AuthContext';

export default function SignUpPage() {
  const { control, handleSubmit, getValues, formState: { isSubmitting } } = useForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const navigate = useNavigate();

  async function onSubmit({ name, email, password }) {
    setError('');
    try {
      await signup({ name, email, password });
      navigate('/projects', { replace: true });
    } catch (requestError) {
      setError(apiError(requestError, 'Unable to create your account.'));
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 5, md: 8 } }}>
      <Paper sx={{ p: { xs: 3, sm: 5 }, border: '1px solid #dce3df', boxShadow: '0 20px 50px rgba(23,40,43,.07)' }}>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 800 }}>READ-ONLY ACCESS</Typography>
        <Typography variant="h3" component="h1" sx={{ mt: 1 }}>Create account</Typography>
        <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
          New registrations receive the <strong>user</strong> role and can view all portfolio records.
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <FormTextField name="name" label="Full name" autoComplete="name" control={control} rules={{ required: 'Name is required.', maxLength: { value: 80, message: 'Name must be 80 characters or fewer.' } }} />
          <FormTextField name="email" label="Email address" type="email" autoComplete="email" control={control} rules={{ required: 'Email is required.', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' } }} />
          <FormTextField name="password" label="Password" type="password" autoComplete="new-password" control={control} rules={{ required: 'Password is required.', minLength: { value: 6, message: 'Use at least 6 characters.' } }} />
          <FormTextField name="confirmPassword" label="Confirm password" type="password" autoComplete="new-password" control={control} rules={{ required: 'Confirm your password.', validate: (value) => value === getValues('password') || 'Passwords do not match.' }} />
          <Button type="submit" fullWidth size="large" variant="contained" disabled={isSubmitting} startIcon={<PersonAddAlt1Icon />} sx={{ mt: 1 }}>
            {isSubmitting ? 'Creating account…' : 'Create user account'}
          </Button>
        </Box>

        <Divider sx={{ my: 3 }} />
        <Typography align="center" color="text.secondary">
          Already registered?{' '}
          <Link component={RouterLink} to="/signin" color="primary" sx={{ fontWeight: 700 }}>Sign in</Link>
        </Typography>
      </Paper>
    </Container>
  );
}
