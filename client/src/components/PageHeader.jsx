import { Box, Button, Chip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

export default function PageHeader({ eyebrow, title, description, count, onAdd, isAdmin }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3, mb: 4, flexWrap: 'wrap' }}>
      <Box sx={{ maxWidth: 720 }}>
        <Typography variant="overline" color="primary" sx={{ fontWeight: 800, letterSpacing: '.12em' }}>{eyebrow}</Typography>
        <Typography variant="h3" component="h1" sx={{ mt: 0.5, mb: 1 }}>{title}</Typography>
        <Typography color="text.secondary" sx={{ fontSize: '1.05rem' }}>{description}</Typography>
        <Chip label={`${count} ${count === 1 ? 'record' : 'records'}`} size="small" sx={{ mt: 2, bgcolor: '#e3ece8', color: '#1c6662', fontWeight: 700 }} />
      </Box>
      {isAdmin && (
        <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={onAdd}>
          Add record
        </Button>
      )}
    </Box>
  );
}
