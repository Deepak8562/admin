import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  CircularProgress,
  Alert,
  Snackbar,
  Checkbox,
  FormGroup,
  FormControlLabel,
  Grid,
  Divider,
} from '@mui/material';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, parse } from 'date-fns';
import api from '../../services/api';

const MarketEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [market, setMarket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success',
  });

  const weekdays = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];

  useEffect(() => {
    if (id !== 'new') {
      fetchMarketDetails();
    } else {
      setLoading(false);
    }
  }, [id]);

  const fetchMarketDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/api/admin/markets/${id}`);
      setMarket(response.data.data);
      
      // Parse time strings to Date objects for the form
      const openTime = parseTimeString(response.data.data.openTime);
      const closeTime = parseTimeString(response.data.data.closeTime);
      const resultTime = parseTimeString(response.data.data.resultTime);
      
      formik.setValues({
        name: response.data.data.name,
        displayName: response.data.data.displayName,
        openTime,
        closeTime,
        resultTime,
        days: response.data.data.days || [],
        active: response.data.data.active,
      });
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching market details:', err);
      setError('Failed to load market details');
      setLoading(false);
    }
  };

  // Helper function to parse time string to Date object
  const parseTimeString = (timeString) => {
    if (!timeString) return null;
    try {
      return parse(timeString, 'HH:mm', new Date());
    } catch (error) {
      console.error('Error parsing time:', error);
      return null;
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const validationSchema = Yup.object({
    name: Yup.string().required('Name is required'),
    displayName: Yup.string().required('Display name is required'),
    openTime: Yup.date().nullable().required('Open time is required'),
    closeTime: Yup.date()
      .nullable()
      .required('Close time is required')
      .test(
        'is-after-open',
        'Close time must be after open time',
        function (value) {
          const { openTime } = this.parent;
          if (!openTime || !value) return true;
          return value > openTime;
        }
      ),
    resultTime: Yup.date()
      .nullable()
      .required('Result time is required')
      .test(
        'is-after-close',
        'Result time must be after close time',
        function (value) {
          const { closeTime } = this.parent;
          if (!closeTime || !value) return true;
          return value > closeTime;
        }
      ),
    days: Yup.array().min(1, 'Select at least one day'),
  });

  const formik = useFormik({
    initialValues: {
      name: '',
      displayName: '',
      openTime: null,
      closeTime: null,
      resultTime: null,
      days: [],
      active: true,
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        // Format time values to strings
        const formattedValues = {
          ...values,
          openTime: values.openTime ? format(values.openTime, 'HH:mm') : null,
          closeTime: values.closeTime ? format(values.closeTime, 'HH:mm') : null,
          resultTime: values.resultTime ? format(values.resultTime, 'HH:mm') : null,
        };

        let response;
        if (id === 'new') {
          response = await api.post('/api/admin/markets', formattedValues);
          showSnackbar('Market created successfully');
        } else {
          response = await api.put(`/api/admin/markets/${id}`, formattedValues);
          showSnackbar('Market updated successfully');
        }

        // Navigate back to market detail or list after a short delay
        setTimeout(() => {
          if (id === 'new') {
            navigate(`/admin/markets/${response.data.data._id}`);
          } else {
            navigate(`/admin/markets/${id}`);
          }
        }, 1500);
      } catch (err) {
        console.error('Error saving market:', err);
        showSnackbar(err.response?.data?.message || 'Failed to save market', 'error');
      }
    },
  });

  const handleDayChange = (day) => {
    const currentDays = [...formik.values.days];
    const dayIndex = currentDays.indexOf(day);

    if (dayIndex === -1) {
      currentDays.push(day);
    } else {
      currentDays.splice(dayIndex, 1);
    }

    formik.setFieldValue('days', currentDays);
  };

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

  if (error && id !== 'new') {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          component={Link}
          to={id === 'new' ? '/admin/markets' : `/admin/markets/${id}`}
          startIcon={<ArrowBackIcon />}
          sx={{ mr: 2 }}
        >
          {id === 'new' ? 'Back to Markets' : 'Back to Market Details'}
        </Button>
        <Typography variant="h4">{id === 'new' ? 'Create Market' : 'Edit Market'}</Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 3 }}>
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Market Name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.name && Boolean(formik.errors.name)}
                helperText={formik.touched.name && formik.errors.name}
                margin="normal"
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="displayName"
                name="displayName"
                label="Display Name"
                value={formik.values.displayName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.displayName && Boolean(formik.errors.displayName)}
                helperText={formik.touched.displayName && formik.errors.displayName}
                margin="normal"
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="h6" sx={{ mb: 2 }}>
                Market Schedule
              </Typography>
            </Grid>

            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <TimePicker
                  label="Open Time"
                  value={formik.values.openTime}
                  onChange={(value) => formik.setFieldValue('openTime', value)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      margin="normal"
                      error={formik.touched.openTime && Boolean(formik.errors.openTime)}
                      helperText={formik.touched.openTime && formik.errors.openTime}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <TimePicker
                  label="Close Time"
                  value={formik.values.closeTime}
                  onChange={(value) => formik.setFieldValue('closeTime', value)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      margin="normal"
                      error={formik.touched.closeTime && Boolean(formik.errors.closeTime)}
                      helperText={formik.touched.closeTime && formik.errors.closeTime}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <TimePicker
                  label="Result Time"
                  value={formik.values.resultTime}
                  onChange={(value) => formik.setFieldValue('resultTime', value)}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth
                      margin="normal"
                      error={formik.touched.resultTime && Boolean(formik.errors.resultTime)}
                      helperText={formik.touched.resultTime && formik.errors.resultTime}
                    />
                  )}
                />
              </LocalizationProvider>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>
                Active Days
              </Typography>
              <FormGroup row>
                {weekdays.map((day) => (
                  <FormControlLabel
                    key={day}
                    control={
                      <Checkbox
                        checked={formik.values.days.includes(day)}
                        onChange={() => handleDayChange(day)}
                        name={`day-${day}`}
                      />
                    }
                    label={day}
                  />
                ))}
              </FormGroup>
              {formik.touched.days && formik.errors.days && (
                <FormHelperText error>{formik.errors.days}</FormHelperText>
              )}
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formik.values.active}
                    onChange={(e) => formik.setFieldValue('active', e.target.checked)}
                    name="active"
                  />
                }
                label="Active (visible to users)"
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<CancelIcon />}
                  component={Link}
                  to={id === 'new' ? '/admin/markets' : `/admin/markets/${id}`}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  startIcon={<SaveIcon />}
                  disabled={!formik.isValid || formik.isSubmitting}
                >
                  {id === 'new' ? 'Create Market' : 'Save Changes'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default MarketEdit;