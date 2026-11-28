import { Button, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <Container sx={{ py: 12, textAlign: 'center' }}>
      <Typography variant="h1" color="primary">404</Typography>
      <Typography variant="h4" sx={{ mt: 2 }}>Page not found</Typography>
      <Typography color="text.secondary" sx={{ mt: 1 }}>The requested page does not exist in this portfolio.</Typography>
      <Button variant="contained" onClick={() => navigate('/')} sx={{ mt: 4 }}>Return home</Button>
    </Container>
  );
}
