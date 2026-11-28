import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import { useForm } from 'react-hook-form';
import api, { apiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ConfirmDialog from './ConfirmDialog';
import FormTextField from './FormTextField';
import PageHeader from './PageHeader';

export default function ResourcePage({ config }) {
  const { user, isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const { control, handleSubmit, reset, setError: setFieldError, formState: { isSubmitting } } = useForm({
    defaultValues: config.defaults,
  });

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(config.endpoint);
      setRecords(data.data);
    } catch (requestError) {
      setError(apiError(requestError, 'Unable to load records. Is the backend running?'));
    } finally {
      setLoading(false);
    }
  }, [config.endpoint]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function openAdd() {
    setEditing(null);
    setFormError('');
    reset({ ...config.defaults, email: user.email });
    setFormOpen(true);
  }

  function openEdit(record) {
    setEditing(record);
    setFormError('');
    const values = Object.fromEntries(
      config.fields.map((field) => [
        field.name,
        field.type === 'date' && record[field.name] ? record[field.name].slice(0, 10) : record[field.name] ?? '',
      ]),
    );
    reset(values);
    setFormOpen(true);
  }

  async function saveRecord(values) {
    setFormError('');
    try {
      const request = editing
        ? api.put(`${config.endpoint}/${editing._id}`, values)
        : api.post(config.endpoint, values);
      const { data } = await request;
      setRecords((current) => editing
        ? current.map((record) => (record._id === editing._id ? data.data : record))
        : [data.data, ...current]);
      setNotice(`${config.singular[0].toUpperCase()}${config.singular.slice(1)} ${editing ? 'updated' : 'created'} successfully.`);
      setFormOpen(false);
    } catch (requestError) {
      const serverErrors = requestError.response?.data?.errors || [];
      serverErrors.forEach((item) => setFieldError(item.field, { message: item.message }));
      setFormError(apiError(requestError, 'Unable to save this record.'));
    }
  }

  async function confirmDelete() {
    setDeleteBusy(true);
    try {
      await api.delete(`${config.endpoint}/${deleting._id}`);
      setRecords((current) => current.filter((record) => record._id !== deleting._id));
      setNotice(`${config.singular[0].toUpperCase()}${config.singular.slice(1)} deleted successfully.`);
      setDeleting(null);
    } catch (requestError) {
      setError(apiError(requestError, 'Unable to delete this record.'));
      setDeleting(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
      <PageHeader
        {...config}
        count={records.length}
        onAdd={openAdd}
        isAdmin={isAdmin}
      />

      {!isAdmin && (
        <Alert severity="info" sx={{ mb: 3 }}>
          You are signed in with the <strong>user</strong> role. You can view all records; create, edit, and delete actions are reserved for administrators.
        </Alert>
      )}
      {notice && <Alert severity="success" onClose={() => setNotice('')} sx={{ mb: 3 }}>{notice}</Alert>}
      {error && <Alert severity="error" action={<Button color="inherit" onClick={loadRecords}>Retry</Button>} sx={{ mb: 3 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 280 }}><CircularProgress /></Box>
      ) : records.length === 0 && !error ? (
        <Card sx={{ border: '1px dashed #b8c9c3', textAlign: 'center', py: 8, bgcolor: 'rgba(255,255,255,.65)' }}>
          <InboxOutlinedIcon sx={{ fontSize: 52, color: '#78908a' }} />
          <Typography variant="h5" sx={{ mt: 2 }}>No {config.title.toLowerCase()} yet</Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            {isAdmin ? 'Select “Add record” to create the first entry.' : 'Records added by an administrator will appear here.'}
          </Typography>
          {isAdmin && <Button variant="contained" onClick={openAdd} sx={{ mt: 3 }}>Add the first record</Button>}
        </Card>
      ) : (
        <Grid container spacing={3}>
          {records.map((record) => (
            <Grid item xs={12} md={6} lg={4} key={record._id}>
              <Card sx={{ height: '100%', border: '1px solid #dce3df', transition: 'transform .2s, box-shadow .2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: '0 14px 35px rgba(23,40,43,.08)' } }}>
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    <Chip label={config.singular} size="small" sx={{ bgcolor: '#e3ece8', color: '#1c6662', fontWeight: 700, textTransform: 'capitalize' }} />
                    <Box sx={{ flexGrow: 1 }} />
                    {isAdmin && (
                      <Box sx={{ display: 'flex', mt: -1, mr: -1 }}>
                        <Tooltip title="Edit record"><IconButton aria-label={`Edit ${config.recordTitle(record)}`} onClick={() => openEdit(record)}><EditOutlinedIcon /></IconButton></Tooltip>
                        <Tooltip title="Delete record"><IconButton aria-label={`Delete ${config.recordTitle(record)}`} color="error" onClick={() => setDeleting(record)}><DeleteOutlineIcon /></IconButton></Tooltip>
                      </Box>
                    )}
                  </Box>
                  <Typography variant="h5" component="h2" sx={{ mt: 2, mb: 2, overflowWrap: 'anywhere' }}>
                    {config.recordTitle(record)}
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  {config.details.map((detail) => (
                    <Box key={detail.label} sx={{ mb: 2 }}>
                      <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase' }}>{detail.label}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{detail.value(record)}</Typography>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={formOpen} onClose={isSubmitting ? undefined : () => setFormOpen(false)} fullWidth maxWidth="md" scroll="paper">
        <Box component="form" onSubmit={handleSubmit(saveRecord)} noValidate>
          <DialogTitle sx={{ fontSize: '1.6rem', fontWeight: 750 }}>
            {editing ? `Edit ${config.singular}` : `Add ${config.singular}`}
          </DialogTitle>
          <DialogContent dividers>
            {formError && <Alert severity="error" sx={{ mb: 3 }}>{formError}</Alert>}
            <Grid container spacing={2}>
              {config.fields.map((field) => (
                <Grid item xs={12} sm={field.sm || 12} key={field.name}>
                  <FormTextField {...field} control={control} />
                </Grid>
              ))}
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2.5 }}>
            <Button onClick={() => setFormOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : editing ? 'Save changes' : 'Create record'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        title={deleting ? config.recordTitle(deleting) : ''}
        onCancel={() => setDeleting(null)}
        onConfirm={confirmDelete}
        busy={deleteBusy}
      />
    </Container>
  );
}
