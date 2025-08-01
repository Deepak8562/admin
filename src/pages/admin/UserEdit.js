import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Grid,
  CircularProgress,
  Alert,
  Divider,
  FormControlLabel,
  Switch,
  InputAdornment,
  IconButton,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';

const UserEdit = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  const fetchUserDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/api/admin/users/${userId}`);
      setUser(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching user details:', err);
      setError('Failed to load user details');
      setLoading(false);
    }
  };

  // Validation schema for user edit form
  const userEditSchema = Yup.object().shape({
    name: Yup.string().required('Full name is required'),
    mobile: Yup.string()
      .required('Mobile number is required')
      .matches(/^[0-9]{10}$/, 'Mobile number must be 10 digits'),
    email: Yup.string().email('Invalid email format').nullable(),
    role: Yup.string().required('Role is required').oneOf(['user', 'admin'], 'Invalid role'),
    isActive: Yup.boolean(),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .nullable(),
  });

  // User edit form
  const userEditFormik = useFormik({
    initialValues: {
      name: '',
      mobile: '',
      email: '',
      role: 'user',
      isActive: true,
      password: '',
    },
    validationSchema: userEditSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        // Only include password in the request if it's provided
        const payload = { ...values };
        if (!payload.password) {
          delete payload.password;
        }

        await api.put(`/api/admin/users/${userId}`, payload);
        setSuccess(true);
        // Scroll to top to show success message
        window.scrollTo(0, 0);
      } catch (err) {
        console.error('Error updating user:', err);
        setError('Failed to update user');
      } finally {
        setSubmitting(false);
      }
    },
    enableReinitialize: true,
  });

  // Set form values when user data is loaded
  useEffect(() => {
    if (user) {
      userEditFormik.setValues({
        name: user.name || '',
        mobile: user.mobile || '',
        email: user.email || '',
        role: user.role || 'user',
        isActive: user.isActive !== undefined ? user.isActive : true,
        password: '', // Always empty for security
      });
    }
  }, [user]);

  const handleToggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '500px',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error && !user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          component={Link}
          to="/admin/users"
          sx={{ mt: 2 }}
        >
          Back to Users
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          component={Link}
          to={`/admin/users/${userId}`}
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        <Typography variant="h4">Edit User</Typography>
      </Box>

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          User information updated successfully!
        </Alert>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Paper elevation={3} sx={{ p: 3 }}>
        <form onSubmit={userEditFormik.handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6">Basic Information</Typography>
              <Divider sx={{ mt: 1, mb: 2 }} />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="name"
                name="name"
                label="Full Name"
                value={userEditFormik.values.name}
                onChange={userEditFormik.handleChange}
                error={userEditFormik.touched.name && Boolean(userEditFormik.errors.name)}
                helperText={userEditFormik.touched.name && userEditFormik.errors.name}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="mobile"
                name="mobile"
                label="Mobile Number"
                value={userEditFormik.values.mobile}
                onChange={userEditFormik.handleChange}
                error={userEditFormik.touched.mobile && Boolean(userEditFormik.errors.mobile)}
                helperText={userEditFormik.touched.mobile && userEditFormik.errors.mobile}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email Address (Optional)"
                value={userEditFormik.values.email}
                onChange={userEditFormik.handleChange}
                error={userEditFormik.touched.email && Boolean(userEditFormik.errors.email)}
                helperText={userEditFormik.touched.email && userEditFormik.errors.email}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="role"
                name="role"
                select
                label="Role"
                value={userEditFormik.values.role}
                onChange={userEditFormik.handleChange}
                error={userEditFormik.touched.role && Boolean(userEditFormik.errors.role)}
                helperText={userEditFormik.touched.role && userEditFormik.errors.role}
                SelectProps={{
                  native: true,
                }}
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={userEditFormik.values.isActive}
                    onChange={(e) => userEditFormik.setFieldValue('isActive', e.target.checked)}
                    name="isActive"
                    color="primary"
                  />
                }
                label="Active Account"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mt: 2 }}>
                Security
              </Typography>
              <Divider sx={{ mt: 1, mb: 2 }} />
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Leave the password field empty if you don't want to change it.
              </Typography>
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                id="password"
                name="password"
                label="New Password"
                type={showPassword ? 'text' : 'password'}
                value={userEditFormik.values.password}
                onChange={userEditFormik.handleChange}
                error={userEditFormik.touched.password && Boolean(userEditFormik.errors.password)}
                helperText={userEditFormik.touched.password && userEditFormik.errors.password}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleToggleShowPassword}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  startIcon={<SaveIcon />}
                  disabled={userEditFormik.isSubmitting}
                  sx={{ minWidth: '150px' }}
                >
                  {userEditFormik.isSubmitting ? <CircularProgress size={24} /> : 'Save Changes'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default UserEdit;