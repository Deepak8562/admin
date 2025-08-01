import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  CircularProgress,
  Alert,
  Grid,
  Breadcrumbs,
  InputAdornment,
  FormControlLabel,
  Switch,
  Snackbar,
} from '@mui/material';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';

const GameEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [game, setGame] = useState(null);

  useEffect(() => {
    fetchGame();
  }, [id]);

  const fetchGame = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/api/admin/games/${id}`);
      setGame(response.data.data);
      // Initialize form with game data
      formik.setValues({
        name: response.data.data.name || '',
        displayName: response.data.data.displayName || '',
        description: response.data.data.description || '',
        numberType: response.data.data.numberType || 'single',
        minNumber: response.data.data.minNumber || 0,
        maxNumber: response.data.data.maxNumber || 9,
        rate: response.data.data.rate || 90,
        isActive: response.data.data.isActive || false,
      });
      setLoading(false);
    } catch (err) {
      console.error('Error fetching game:', err);
      setError('Failed to load game details');
      setLoading(false);
    }
  };

  // Game edit form validation schema
  const gameSchema = Yup.object().shape({
    name: Yup.string().required('Game name is required'),
    displayName: Yup.string().required('Display name is required'),
    description: Yup.string(),
    numberType: Yup.string().required('Number type is required'),
    minNumber: Yup.number().required('Minimum number is required'),
    maxNumber: Yup.number().required('Maximum number is required'),
    rate: Yup.number().required('Rate is required').positive('Rate must be positive'),
    isActive: Yup.boolean(),
  });

  // Game edit form
  const formik = useFormik({
    initialValues: {
      name: '',
      displayName: '',
      description: '',
      numberType: 'single',
      minNumber: 0,
      maxNumber: 9,
      rate: 90,
      isActive: true,
    },
    validationSchema: gameSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await api.put(`/api/admin/games/${id}`, values);
        setSuccess(true);
        setTimeout(() => {
          navigate('/admin/games');
        }, 2000);
      } catch (err) {
        console.error('Error updating game:', err);
        setError('Failed to update game');
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Update min/max number based on number type
  useEffect(() => {
    const numberType = formik.values.numberType;
    if (numberType === 'single') {
      formik.setFieldValue('minNumber', 0);
      formik.setFieldValue('maxNumber', 9);
    } else if (numberType === 'jodi') {
      formik.setFieldValue('minNumber', 0);
      formik.setFieldValue('maxNumber', 99);
    } else if (numberType === 'panna') {
      formik.setFieldValue('minNumber', 100);
      formik.setFieldValue('maxNumber', 999);
    }
  }, [formik.values.numberType]);

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '300px',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error && !game) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          component={Link}
          to="/admin/games"
          variant="outlined"
          sx={{ mt: 2 }}
        >
          Back to Games
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link to="/admin" style={{ textDecoration: 'none', color: 'inherit' }}>
          Dashboard
        </Link>
        <Link to="/admin/games" style={{ textDecoration: 'none', color: 'inherit' }}>
          Games
        </Link>
        <Typography color="text.primary">Edit Game</Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4">Edit Game</Typography>
        <Button
          variant="outlined"
          component={Link}
          to="/admin/games"
        >
          Back to Games
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3 }}>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Game Name"
                value={formik.values.name}
                onChange={formik.handleChange}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={
                  (formik.touched.name && formik.errors.name) ||
                  'Unique identifier (e.g., single, jodi, panna)'
                }
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="displayName"
                name="displayName"
                label="Display Name"
                value={formik.values.displayName}
                onChange={formik.handleChange}
                error={formik.touched.displayName && Boolean(formik.errors.displayName)}
                helperText={
                  (formik.touched.displayName && formik.errors.displayName) ||
                  'Name shown to users (e.g., Single Digit, Jodi Digit)'
                }
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                id="description"
                name="description"
                label="Description"
                multiline
                rows={3}
                value={formik.values.description}
                onChange={formik.handleChange}
                error={formik.touched.description && Boolean(formik.errors.description)}
                helperText={
                  (formik.touched.description && formik.errors.description) ||
                  'Optional description of the game'
                }
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="numberType"
                name="numberType"
                select
                label="Number Type"
                value={formik.values.numberType}
                onChange={formik.handleChange}
                error={formik.touched.numberType && Boolean(formik.errors.numberType)}
                helperText={
                  (formik.touched.numberType && formik.errors.numberType) ||
                  'Type of number for this game'
                }
                SelectProps={{
                  native: true,
                }}
              >
                <option value="single">Single Digit (0-9)</option>
                <option value="jodi">Jodi Digit (00-99)</option>
                <option value="panna">Panna (100-999)</option>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="rate"
                name="rate"
                label="Payout Rate"
                type="number"
                value={formik.values.rate}
                onChange={formik.handleChange}
                error={formik.touched.rate && Boolean(formik.errors.rate)}
                helperText={
                  (formik.touched.rate && formik.errors.rate) ||
                  'Multiplier for winning (e.g., 90 means 90x the bid amount)'
                }
                InputProps={{
                  endAdornment: <InputAdornment position="end">x</InputAdornment>,
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="minNumber"
                name="minNumber"
                label="Minimum Number"
                type="number"
                value={formik.values.minNumber}
                onChange={formik.handleChange}
                error={formik.touched.minNumber && Boolean(formik.errors.minNumber)}
                helperText={
                  (formik.touched.minNumber && formik.errors.minNumber) ||
                  'Minimum allowed number'
                }
                disabled={true} // Auto-set based on number type
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                id="maxNumber"
                name="maxNumber"
                label="Maximum Number"
                type="number"
                value={formik.values.maxNumber}
                onChange={formik.handleChange}
                error={formik.touched.maxNumber && Boolean(formik.errors.maxNumber)}
                helperText={
                  (formik.touched.maxNumber && formik.errors.maxNumber) ||
                  'Maximum allowed number'
                }
                disabled={true} // Auto-set based on number type
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formik.values.isActive}
                    onChange={(e) => formik.setFieldValue('isActive', e.target.checked)}
                    name="isActive"
                    color="primary"
                  />
                }
                label="Active Game"
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  component={Link}
                  to="/admin/games"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  disabled={formik.isSubmitting}
                >
                  {formik.isSubmitting ? <CircularProgress size={24} /> : 'Save Changes'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>

      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={() => setSuccess(false)}
        message="Game updated successfully"
      />
    </Box>
  );
};

export default GameEdit;