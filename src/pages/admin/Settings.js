import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Grid,
  TextField,
  Switch,
  FormControlLabel,
  Divider,
  Snackbar,
  Tabs,
  Tab,
  IconButton,
  InputAdornment,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import {
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';

// Tab panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const Settings = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [settings, setSettings] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [openAddPaymentDialog, setOpenAddPaymentDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchPaymentMethods();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/admin/settings');
      setSettings(response.data.data);
      // Initialize form with settings data
      generalFormik.setValues({
        siteName: response.data.data?.siteName || '',
        siteDescription: response.data.data?.siteDescription || '',
        contactEmail: response.data.data?.contactEmail || '',
        contactPhone: response.data.data?.contactPhone || '',
        maintenanceMode: response.data.data?.maintenanceMode || false,
        registrationEnabled: response.data.data?.registrationEnabled || true,
      });

      // Initialize wallet settings form
      walletFormik.setValues({
        minDepositAmount: response.data.data?.minDepositAmount || 100,
        maxDepositAmount: response.data.data?.maxDepositAmount || 10000,
        minWithdrawAmount: response.data.data?.minWithdrawAmount || 100,
        maxWithdrawAmount: response.data.data?.maxWithdrawAmount || 10000,
        withdrawalFeePercentage: response.data.data?.withdrawalFeePercentage || 0,
        withdrawalEnabled: response.data.data?.withdrawalEnabled || true,
        depositEnabled: response.data.data?.depositEnabled || true,
      });

      // Initialize notification settings form
      notificationFormik.setValues({
        emailNotificationsEnabled: response.data.data?.emailNotificationsEnabled || false,
        smsNotificationsEnabled: response.data.data?.smsNotificationsEnabled || true,
        newUserNotification: response.data.data?.newUserNotification || true,
        newDepositNotification: response.data.data?.newDepositNotification || true,
        newWithdrawalNotification: response.data.data?.newWithdrawalNotification || true,
        resultDeclarationNotification: response.data.data?.resultDeclarationNotification || true,
      });

      setLoading(false);
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError('Failed to load settings');
      setLoading(false);
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      const response = await api.get('/api/admin/payment-methods');
      setPaymentMethods(response.data.data);
    } catch (err) {
      console.error('Error fetching payment methods:', err);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // General settings form validation schema
  const generalSettingsSchema = Yup.object().shape({
    siteName: Yup.string().required('Site name is required'),
    siteDescription: Yup.string(),
    contactEmail: Yup.string().email('Invalid email address'),
    contactPhone: Yup.string(),
    maintenanceMode: Yup.boolean(),
    registrationEnabled: Yup.boolean(),
  });

  // Wallet settings form validation schema
  const walletSettingsSchema = Yup.object().shape({
    minDepositAmount: Yup.number().required('Minimum deposit amount is required').min(0),
    maxDepositAmount: Yup.number().required('Maximum deposit amount is required').min(0),
    minWithdrawAmount: Yup.number().required('Minimum withdraw amount is required').min(0),
    maxWithdrawAmount: Yup.number().required('Maximum withdraw amount is required').min(0),
    withdrawalFeePercentage: Yup.number().required('Withdrawal fee is required').min(0).max(100),
    withdrawalEnabled: Yup.boolean(),
    depositEnabled: Yup.boolean(),
  });

  // Notification settings form validation schema
  const notificationSettingsSchema = Yup.object().shape({
    emailNotificationsEnabled: Yup.boolean(),
    smsNotificationsEnabled: Yup.boolean(),
    newUserNotification: Yup.boolean(),
    newDepositNotification: Yup.boolean(),
    newWithdrawalNotification: Yup.boolean(),
    resultDeclarationNotification: Yup.boolean(),
  });

  // Payment method form validation schema
  const paymentMethodSchema = Yup.object().shape({
    name: Yup.string().required('Name is required'),
    description: Yup.string(),
    accountNumber: Yup.string().required('Account number is required'),
    accountHolderName: Yup.string().required('Account holder name is required'),
    bankName: Yup.string(),
    ifscCode: Yup.string(),
    upiId: Yup.string(),
    qrCode: Yup.string(),
    isActive: Yup.boolean(),
  });

  // General settings form
  const generalFormik = useFormik({
    initialValues: {
      siteName: '',
      siteDescription: '',
      contactEmail: '',
      contactPhone: '',
      maintenanceMode: false,
      registrationEnabled: true,
    },
    validationSchema: generalSettingsSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await api.put('/api/admin/settings/general', values);
        setSuccessMessage('General settings updated successfully');
        setSuccess(true);
      } catch (err) {
        console.error('Error updating general settings:', err);
        setError('Failed to update general settings');
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Wallet settings form
  const walletFormik = useFormik({
    initialValues: {
      minDepositAmount: 100,
      maxDepositAmount: 10000,
      minWithdrawAmount: 100,
      maxWithdrawAmount: 10000,
      withdrawalFeePercentage: 0,
      withdrawalEnabled: true,
      depositEnabled: true,
    },
    validationSchema: walletSettingsSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await api.put('/api/admin/settings/wallet', values);
        setSuccessMessage('Wallet settings updated successfully');
        setSuccess(true);
      } catch (err) {
        console.error('Error updating wallet settings:', err);
        setError('Failed to update wallet settings');
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Notification settings form
  const notificationFormik = useFormik({
    initialValues: {
      emailNotificationsEnabled: false,
      smsNotificationsEnabled: true,
      newUserNotification: true,
      newDepositNotification: true,
      newWithdrawalNotification: true,
      resultDeclarationNotification: true,
    },
    validationSchema: notificationSettingsSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        await api.put('/api/admin/settings/notifications', values);
        setSuccessMessage('Notification settings updated successfully');
        setSuccess(true);
      } catch (err) {
        console.error('Error updating notification settings:', err);
        setError('Failed to update notification settings');
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Payment method form
  const paymentMethodFormik = useFormik({
    initialValues: {
      name: '',
      description: '',
      accountNumber: '',
      accountHolderName: '',
      bankName: '',
      ifscCode: '',
      upiId: '',
      qrCode: '',
      isActive: true,
    },
    validationSchema: paymentMethodSchema,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        await api.post('/api/admin/payment-methods', values);
        fetchPaymentMethods();
        resetForm();
        setOpenAddPaymentDialog(false);
        setSuccessMessage('Payment method added successfully');
        setSuccess(true);
      } catch (err) {
        console.error('Error adding payment method:', err);
        setError('Failed to add payment method');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleDeleteClick = (paymentMethod) => {
    setSelectedPaymentMethod(paymentMethod);
    setOpenDeleteDialog(true);
  };

  const handleDeletePaymentMethod = async () => {
    if (!selectedPaymentMethod) return;

    try {
      await api.delete(`/api/admin/payment-methods/${selectedPaymentMethod._id}`);
      fetchPaymentMethods();
      setOpenDeleteDialog(false);
      setSelectedPaymentMethod(null);
      setSuccessMessage('Payment method deleted successfully');
      setSuccess(true);
    } catch (err) {
      console.error('Error deleting payment method:', err);
      setError('Failed to delete payment method');
    }
  };

  const handleTogglePaymentMethodStatus = async (id, currentStatus) => {
    try {
      await api.put(`/api/admin/payment-methods/${id}/toggle-status`, {
        isActive: !currentStatus,
      });
      fetchPaymentMethods();
      setSuccessMessage('Payment method status updated successfully');
      setSuccess(true);
    } catch (err) {
      console.error('Error toggling payment method status:', err);
      setError('Failed to update payment method status');
    }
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

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Application Settings
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <Paper elevation={3} sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="General" />
          <Tab label="Wallet" />
          <Tab label="Payment Methods" />
          <Tab label="Notifications" />
        </Tabs>

        {/* General Settings Tab */}
        <TabPanel value={tabValue} index={0}>
          <form onSubmit={generalFormik.handleSubmit}>
            <Grid container spacing={3} sx={{ p: 2 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="siteName"
                  name="siteName"
                  label="Site Name"
                  value={generalFormik.values.siteName}
                  onChange={generalFormik.handleChange}
                  error={generalFormik.touched.siteName && Boolean(generalFormik.errors.siteName)}
                  helperText={
                    (generalFormik.touched.siteName && generalFormik.errors.siteName) ||
                    'Name of your application'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="contactEmail"
                  name="contactEmail"
                  label="Contact Email"
                  value={generalFormik.values.contactEmail}
                  onChange={generalFormik.handleChange}
                  error={
                    generalFormik.touched.contactEmail &&
                    Boolean(generalFormik.errors.contactEmail)
                  }
                  helperText={
                    (generalFormik.touched.contactEmail && generalFormik.errors.contactEmail) ||
                    'Primary contact email'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="contactPhone"
                  name="contactPhone"
                  label="Contact Phone"
                  value={generalFormik.values.contactPhone}
                  onChange={generalFormik.handleChange}
                  error={
                    generalFormik.touched.contactPhone &&
                    Boolean(generalFormik.errors.contactPhone)
                  }
                  helperText={
                    (generalFormik.touched.contactPhone && generalFormik.errors.contactPhone) ||
                    'Primary contact phone number'
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="siteDescription"
                  name="siteDescription"
                  label="Site Description"
                  multiline
                  rows={3}
                  value={generalFormik.values.siteDescription}
                  onChange={generalFormik.handleChange}
                  error={
                    generalFormik.touched.siteDescription &&
                    Boolean(generalFormik.errors.siteDescription)
                  }
                  helperText={
                    (generalFormik.touched.siteDescription &&
                      generalFormik.errors.siteDescription) ||
                    'Brief description of your application'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={generalFormik.values.maintenanceMode}
                      onChange={(e) =>
                        generalFormik.setFieldValue('maintenanceMode', e.target.checked)
                      }
                      name="maintenanceMode"
                      color="primary"
                    />
                  }
                  label="Maintenance Mode"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  When enabled, only admins can access the site
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={generalFormik.values.registrationEnabled}
                      onChange={(e) =>
                        generalFormik.setFieldValue('registrationEnabled', e.target.checked)
                      }
                      name="registrationEnabled"
                      color="primary"
                    />
                  }
                  label="Enable User Registration"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Allow new users to register
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    disabled={generalFormik.isSubmitting}
                  >
                    {generalFormik.isSubmitting ? (
                      <CircularProgress size={24} />
                    ) : (
                      'Save General Settings'
                    )}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </TabPanel>

        {/* Wallet Settings Tab */}
        <TabPanel value={tabValue} index={1}>
          <form onSubmit={walletFormik.handleSubmit}>
            <Grid container spacing={3} sx={{ p: 2 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="minDepositAmount"
                  name="minDepositAmount"
                  label="Minimum Deposit Amount"
                  type="number"
                  value={walletFormik.values.minDepositAmount}
                  onChange={walletFormik.handleChange}
                  error={
                    walletFormik.touched.minDepositAmount &&
                    Boolean(walletFormik.errors.minDepositAmount)
                  }
                  helperText={
                    (walletFormik.touched.minDepositAmount &&
                      walletFormik.errors.minDepositAmount) ||
                    'Minimum amount a user can deposit'
                  }
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="maxDepositAmount"
                  name="maxDepositAmount"
                  label="Maximum Deposit Amount"
                  type="number"
                  value={walletFormik.values.maxDepositAmount}
                  onChange={walletFormik.handleChange}
                  error={
                    walletFormik.touched.maxDepositAmount &&
                    Boolean(walletFormik.errors.maxDepositAmount)
                  }
                  helperText={
                    (walletFormik.touched.maxDepositAmount &&
                      walletFormik.errors.maxDepositAmount) ||
                    'Maximum amount a user can deposit'
                  }
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="minWithdrawAmount"
                  name="minWithdrawAmount"
                  label="Minimum Withdrawal Amount"
                  type="number"
                  value={walletFormik.values.minWithdrawAmount}
                  onChange={walletFormik.handleChange}
                  error={
                    walletFormik.touched.minWithdrawAmount &&
                    Boolean(walletFormik.errors.minWithdrawAmount)
                  }
                  helperText={
                    (walletFormik.touched.minWithdrawAmount &&
                      walletFormik.errors.minWithdrawAmount) ||
                    'Minimum amount a user can withdraw'
                  }
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="maxWithdrawAmount"
                  name="maxWithdrawAmount"
                  label="Maximum Withdrawal Amount"
                  type="number"
                  value={walletFormik.values.maxWithdrawAmount}
                  onChange={walletFormik.handleChange}
                  error={
                    walletFormik.touched.maxWithdrawAmount &&
                    Boolean(walletFormik.errors.maxWithdrawAmount)
                  }
                  helperText={
                    (walletFormik.touched.maxWithdrawAmount &&
                      walletFormik.errors.maxWithdrawAmount) ||
                    'Maximum amount a user can withdraw'
                  }
                  InputProps={{
                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="withdrawalFeePercentage"
                  name="withdrawalFeePercentage"
                  label="Withdrawal Fee Percentage"
                  type="number"
                  value={walletFormik.values.withdrawalFeePercentage}
                  onChange={walletFormik.handleChange}
                  error={
                    walletFormik.touched.withdrawalFeePercentage &&
                    Boolean(walletFormik.errors.withdrawalFeePercentage)
                  }
                  helperText={
                    (walletFormik.touched.withdrawalFeePercentage &&
                      walletFormik.errors.withdrawalFeePercentage) ||
                    'Fee percentage charged on withdrawals (0-100)'
                  }
                  InputProps={{
                    endAdornment: <InputAdornment position="end">%</InputAdornment>,
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={walletFormik.values.depositEnabled}
                      onChange={(e) =>
                        walletFormik.setFieldValue('depositEnabled', e.target.checked)
                      }
                      name="depositEnabled"
                      color="primary"
                    />
                  }
                  label="Enable Deposits"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Allow users to deposit funds
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={walletFormik.values.withdrawalEnabled}
                      onChange={(e) =>
                        walletFormik.setFieldValue('withdrawalEnabled', e.target.checked)
                      }
                      name="withdrawalEnabled"
                      color="primary"
                    />
                  }
                  label="Enable Withdrawals"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Allow users to withdraw funds
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    disabled={walletFormik.isSubmitting}
                  >
                    {walletFormik.isSubmitting ? (
                      <CircularProgress size={24} />
                    ) : (
                      'Save Wallet Settings'
                    )}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </TabPanel>

        {/* Payment Methods Tab */}
        <TabPanel value={tabValue} index={2}>
          <Box sx={{ p: 2 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 3,
              }}
            >
              <Typography variant="h6">Payment Methods</Typography>
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() => setOpenAddPaymentDialog(true)}
              >
                Add Payment Method
              </Button>
            </Box>

            <Grid container spacing={3}>
              {paymentMethods.length === 0 ? (
                <Grid item xs={12}>
                  <Alert severity="info">
                    No payment methods found. Add a payment method to enable deposits and
                    withdrawals.
                  </Alert>
                </Grid>
              ) : (
                paymentMethods.map((method) => (
                  <Grid item xs={12} sm={6} md={4} key={method._id}>
                    <Card elevation={2}>
                      <CardContent>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6" component="div">
                            {method.name}
                          </Typography>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={method.isActive}
                                onChange={() =>
                                  handleTogglePaymentMethodStatus(method._id, method.isActive)
                                }
                                size="small"
                                color="primary"
                              />
                            }
                            label={method.isActive ? 'Active' : 'Inactive'}
                          />
                        </Box>

                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {method.description || 'No description'}
                        </Typography>

                        <Divider sx={{ my: 1 }} />

                        <Grid container spacing={1}>
                          {method.accountHolderName && (
                            <Grid item xs={12}>
                              <Typography variant="body2">
                                <strong>Account Holder:</strong> {method.accountHolderName}
                              </Typography>
                            </Grid>
                          )}

                          {method.accountNumber && (
                            <Grid item xs={12}>
                              <Typography variant="body2">
                                <strong>Account Number:</strong> {method.accountNumber}
                              </Typography>
                            </Grid>
                          )}

                          {method.bankName && (
                            <Grid item xs={12}>
                              <Typography variant="body2">
                                <strong>Bank:</strong> {method.bankName}
                              </Typography>
                            </Grid>
                          )}

                          {method.ifscCode && (
                            <Grid item xs={12}>
                              <Typography variant="body2">
                                <strong>IFSC:</strong> {method.ifscCode}
                              </Typography>
                            </Grid>
                          )}

                          {method.upiId && (
                            <Grid item xs={12}>
                              <Typography variant="body2">
                                <strong>UPI ID:</strong> {method.upiId}
                              </Typography>
                            </Grid>
                          )}

                          {method.qrCode && (
                            <Grid item xs={12}>
                              <Typography variant="body2">
                                <strong>QR Code:</strong> {method.qrCode}
                              </Typography>
                            </Grid>
                          )}
                        </Grid>
                      </CardContent>
                      <CardActions>
                        <Button
                          size="small"
                          startIcon={<EditIcon />}
                          onClick={() => {
                            // Handle edit payment method
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={() => handleDeleteClick(method)}
                        >
                          Delete
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          </Box>
        </TabPanel>

        {/* Notification Settings Tab */}
        <TabPanel value={tabValue} index={3}>
          <form onSubmit={notificationFormik.handleSubmit}>
            <Grid container spacing={3} sx={{ p: 2 }}>
              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationFormik.values.emailNotificationsEnabled}
                      onChange={(e) =>
                        notificationFormik.setFieldValue(
                          'emailNotificationsEnabled',
                          e.target.checked
                        )
                      }
                      name="emailNotificationsEnabled"
                      color="primary"
                    />
                  }
                  label="Enable Email Notifications"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Send notifications via email
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationFormik.values.smsNotificationsEnabled}
                      onChange={(e) =>
                        notificationFormik.setFieldValue(
                          'smsNotificationsEnabled',
                          e.target.checked
                        )
                      }
                      name="smsNotificationsEnabled"
                      color="primary"
                    />
                  }
                  label="Enable SMS Notifications"
                />
                <Typography variant="caption" color="text.secondary" display="block">
                  Send notifications via SMS
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle1" gutterBottom>
                  Admin Notification Preferences
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationFormik.values.newUserNotification}
                      onChange={(e) =>
                        notificationFormik.setFieldValue('newUserNotification', e.target.checked)
                      }
                      name="newUserNotification"
                      color="primary"
                    />
                  }
                  label="New User Registration"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationFormik.values.newDepositNotification}
                      onChange={(e) =>
                        notificationFormik.setFieldValue(
                          'newDepositNotification',
                          e.target.checked
                        )
                      }
                      name="newDepositNotification"
                      color="primary"
                    />
                  }
                  label="New Deposit Request"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationFormik.values.newWithdrawalNotification}
                      onChange={(e) =>
                        notificationFormik.setFieldValue(
                          'newWithdrawalNotification',
                          e.target.checked
                        )
                      }
                      name="newWithdrawalNotification"
                      color="primary"
                    />
                  }
                  label="New Withdrawal Request"
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={notificationFormik.values.resultDeclarationNotification}
                      onChange={(e) =>
                        notificationFormik.setFieldValue(
                          'resultDeclarationNotification',
                          e.target.checked
                        )
                      }
                      name="resultDeclarationNotification"
                      color="primary"
                    />
                  }
                  label="Result Declaration"
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    disabled={notificationFormik.isSubmitting}
                  >
                    {notificationFormik.isSubmitting ? (
                      <CircularProgress size={24} />
                    ) : (
                      'Save Notification Settings'
                    )}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </TabPanel>
      </Paper>

      {/* Add Payment Method Dialog */}
      <Dialog
        open={openAddPaymentDialog}
        onClose={() => setOpenAddPaymentDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Payment Method</DialogTitle>
        <form onSubmit={paymentMethodFormik.handleSubmit}>
          <DialogContent>
            <DialogContentText sx={{ mb: 3 }}>
              Please fill in the details for the new payment method.
            </DialogContentText>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="name"
                  name="name"
                  label="Payment Method Name"
                  value={paymentMethodFormik.values.name}
                  onChange={paymentMethodFormik.handleChange}
                  error={paymentMethodFormik.touched.name && Boolean(paymentMethodFormik.errors.name)}
                  helperText={
                    (paymentMethodFormik.touched.name && paymentMethodFormik.errors.name) ||
                    'e.g., Bank Transfer, UPI, PayTM'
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
                  rows={2}
                  value={paymentMethodFormik.values.description}
                  onChange={paymentMethodFormik.handleChange}
                  error={
                    paymentMethodFormik.touched.description &&
                    Boolean(paymentMethodFormik.errors.description)
                  }
                  helperText={
                    (paymentMethodFormik.touched.description &&
                      paymentMethodFormik.errors.description) ||
                    'Optional instructions for users'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="accountHolderName"
                  name="accountHolderName"
                  label="Account Holder Name"
                  value={paymentMethodFormik.values.accountHolderName}
                  onChange={paymentMethodFormik.handleChange}
                  error={
                    paymentMethodFormik.touched.accountHolderName &&
                    Boolean(paymentMethodFormik.errors.accountHolderName)
                  }
                  helperText={
                    (paymentMethodFormik.touched.accountHolderName &&
                      paymentMethodFormik.errors.accountHolderName) ||
                    'Name on the account'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="accountNumber"
                  name="accountNumber"
                  label="Account Number"
                  value={paymentMethodFormik.values.accountNumber}
                  onChange={paymentMethodFormik.handleChange}
                  error={
                    paymentMethodFormik.touched.accountNumber &&
                    Boolean(paymentMethodFormik.errors.accountNumber)
                  }
                  helperText={
                    (paymentMethodFormik.touched.accountNumber &&
                      paymentMethodFormik.errors.accountNumber) ||
                    'Bank account number or payment ID'
                  }
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                    type: showPassword ? 'text' : 'password',
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="bankName"
                  name="bankName"
                  label="Bank Name"
                  value={paymentMethodFormik.values.bankName}
                  onChange={paymentMethodFormik.handleChange}
                  error={
                    paymentMethodFormik.touched.bankName &&
                    Boolean(paymentMethodFormik.errors.bankName)
                  }
                  helperText={
                    (paymentMethodFormik.touched.bankName && paymentMethodFormik.errors.bankName) ||
                    'Optional bank name'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="ifscCode"
                  name="ifscCode"
                  label="IFSC Code"
                  value={paymentMethodFormik.values.ifscCode}
                  onChange={paymentMethodFormik.handleChange}
                  error={
                    paymentMethodFormik.touched.ifscCode &&
                    Boolean(paymentMethodFormik.errors.ifscCode)
                  }
                  helperText={
                    (paymentMethodFormik.touched.ifscCode && paymentMethodFormik.errors.ifscCode) ||
                    'Optional IFSC code for bank transfers'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="upiId"
                  name="upiId"
                  label="UPI ID"
                  value={paymentMethodFormik.values.upiId}
                  onChange={paymentMethodFormik.handleChange}
                  error={paymentMethodFormik.touched.upiId && Boolean(paymentMethodFormik.errors.upiId)}
                  helperText={
                    (paymentMethodFormik.touched.upiId && paymentMethodFormik.errors.upiId) ||
                    'Optional UPI ID for UPI payments'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="qrCode"
                  name="qrCode"
                  label="QR Code URL"
                  value={paymentMethodFormik.values.qrCode}
                  onChange={paymentMethodFormik.handleChange}
                  error={paymentMethodFormik.touched.qrCode && Boolean(paymentMethodFormik.errors.qrCode)}
                  helperText={
                    (paymentMethodFormik.touched.qrCode && paymentMethodFormik.errors.qrCode) ||
                    'Optional URL to payment QR code image'
                  }
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={paymentMethodFormik.values.isActive}
                      onChange={(e) =>
                        paymentMethodFormik.setFieldValue('isActive', e.target.checked)
                      }
                      name="isActive"
                      color="primary"
                    />
                  }
                  label="Active Payment Method"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenAddPaymentDialog(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={paymentMethodFormik.isSubmitting}
            >
              {paymentMethodFormik.isSubmitting ? <CircularProgress size={24} /> : 'Add Method'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Payment Method Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Payment Method</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the payment method "{selectedPaymentMethod?.name}"? This
            action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeletePaymentMethod} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={success}
        autoHideDuration={6000}
        onClose={() => setSuccess(false)}
        message={successMessage}
      />
    </Box>
  );
};

export default Settings;