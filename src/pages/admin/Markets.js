import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Tooltip,
  Button,
  TextField,
  InputAdornment,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  CircularProgress,
  Alert,
  Chip,
  Switch,
  FormControlLabel,
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  FormHelperText,
} from '@mui/material';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  PlayArrow as PlayArrowIcon,
  Stop as StopIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';
import { format, parse } from 'date-fns';

const Markets = () => {
  const [markets, setMarkets] = useState([]);
  const [filteredMarkets, setFilteredMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedMarket, setSelectedMarket] = useState(null);
  const [showInactive, setShowInactive] = useState(false);
  const [openResultDialog, setOpenResultDialog] = useState(false);

  useEffect(() => {
    fetchMarkets();
  }, []);

  useEffect(() => {
    filterMarkets();
  }, [searchTerm, markets, showInactive]);

  const fetchMarkets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/admin/markets');
      setMarkets(response.data.data);
      setFilteredMarkets(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching markets:', err);
      setError('Failed to load markets');
      setLoading(false);
    }
  };

  const filterMarkets = () => {
    let filtered = markets;

    // Filter by active status if needed
    if (!showInactive) {
      filtered = filtered.filter((market) => market.isActive);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (market) =>
          market.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          market.displayName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredMarkets(filtered);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setPage(0);
  };

  const handleRefresh = () => {
    fetchMarkets();
  };

  const handleToggleActive = async (marketId, currentStatus) => {
    try {
      await api.put(`/api/admin/markets/${marketId}/toggle-status`, {
        isActive: !currentStatus,
      });

      // Update the market in the state
      setMarkets((prevMarkets) =>
        prevMarkets.map((market) =>
          market._id === marketId ? { ...market, isActive: !currentStatus } : market
        )
      );
    } catch (err) {
      console.error('Error toggling market status:', err);
    }
  };

  const handleDeleteClick = (market) => {
    setSelectedMarket(market);
    setOpenDeleteDialog(true);
  };

  const handleDeleteMarket = async () => {
    if (!selectedMarket) return;

    try {
      await api.delete(`/api/admin/markets/${selectedMarket._id}`);
      setMarkets((prevMarkets) => prevMarkets.filter((market) => market._id !== selectedMarket._id));
      setOpenDeleteDialog(false);
      setSelectedMarket(null);
    } catch (err) {
      console.error('Error deleting market:', err);
    }
  };

  const handleResultClick = (market) => {
    setSelectedMarket(market);
    resultFormik.setValues({
      marketId: market._id,
      resultDate: format(new Date(), 'yyyy-MM-dd'),
      resultNumber: '',
    });
    setOpenResultDialog(true);
  };

  // Format time for display
  const formatTime = (timeString) => {
    if (!timeString) return 'Not set';
    try {
      // Parse the time string (assuming it's in HH:mm format)
      const date = parse(timeString, 'HH:mm', new Date());
      // Format it for display
      return format(date, 'h:mm a');
    } catch (error) {
      console.error('Error formatting time:', error);
      return timeString; // Return the original string if parsing fails
    }
  };

  // Add market form validation schema
  const addMarketSchema = Yup.object().shape({
    name: Yup.string().required('Market name is required'),
    displayName: Yup.string().required('Display name is required'),
    openTime: Yup.string().required('Open time is required'),
    closeTime: Yup.string().required('Close time is required'),
    resultTime: Yup.string().required('Result time is required'),
    isActive: Yup.boolean(),
  });

  // Add market form
  const addMarketFormik = useFormik({
    initialValues: {
      name: '',
      displayName: '',
      openTime: null,
      closeTime: null,
      resultTime: null,
      isActive: true,
    },
    validationSchema: addMarketSchema,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        // Format times to HH:mm format for API
        const formattedValues = {
          ...values,
          openTime: values.openTime ? format(values.openTime, 'HH:mm') : null,
          closeTime: values.closeTime ? format(values.closeTime, 'HH:mm') : null,
          resultTime: values.resultTime ? format(values.resultTime, 'HH:mm') : null,
        };

        const response = await api.post('/api/admin/markets', formattedValues);
        setMarkets((prevMarkets) => [response.data.data, ...prevMarkets]);
        resetForm();
        setOpenAddDialog(false);
      } catch (err) {
        console.error('Error adding market:', err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Result form validation schema
  const resultSchema = Yup.object().shape({
    marketId: Yup.string().required('Market is required'),
    resultDate: Yup.string().required('Date is required'),
    resultNumber: Yup.string()
      .required('Result number is required')
      .matches(/^[0-9]{1,3}$/, 'Result must be a number between 0-999'),
  });

  // Result form
  const resultFormik = useFormik({
    initialValues: {
      marketId: '',
      resultDate: format(new Date(), 'yyyy-MM-dd'),
      resultNumber: '',
    },
    validationSchema: resultSchema,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        await api.post('/api/admin/results', values);
        resetForm();
        setOpenResultDialog(false);
        // Optionally refresh markets to show updated result status
        fetchMarkets();
      } catch (err) {
        console.error('Error declaring result:', err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  return (
    <Box sx={{ p: 3 }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4">Market Management</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setOpenAddDialog(true)}
        >
          Add Market
        </Button>
      </Box>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 2,
            mb: 2,
          }}
        >
          <TextField
            placeholder="Search by name"
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={handleSearchChange}
            sx={{ flexGrow: 1, maxWidth: '500px' }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={showInactive}
                  onChange={(e) => setShowInactive(e.target.checked)}
                  color="primary"
                />
              }
              label="Show Inactive Markets"
            />
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </Box>

        {loading ? (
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
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <>
            <TableContainer>
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Display Name</TableCell>
                    <TableCell>Open Time</TableCell>
                    <TableCell>Close Time</TableCell>
                    <TableCell>Result Time</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredMarkets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        No markets found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredMarkets
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((market) => (
                        <TableRow key={market._id}>
                          <TableCell>{market.name}</TableCell>
                          <TableCell>{market.displayName}</TableCell>
                          <TableCell>{formatTime(market.openTime)}</TableCell>
                          <TableCell>{formatTime(market.closeTime)}</TableCell>
                          <TableCell>{formatTime(market.resultTime)}</TableCell>
                          <TableCell>
                            <Chip
                              label={market.isActive ? 'Active' : 'Inactive'}
                              color={market.isActive ? 'success' : 'error'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                              <Tooltip title="View Details">
                                <IconButton
                                  component={Link}
                                  to={`/admin/markets/${market._id}`}
                                  size="small"
                                >
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit Market">
                                <IconButton
                                  component={Link}
                                  to={`/admin/markets/${market._id}/edit`}
                                  size="small"
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Declare Result">
                                <IconButton
                                  onClick={() => handleResultClick(market)}
                                  size="small"
                                  color="primary"
                                >
                                  <ScheduleIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={market.isActive ? 'Deactivate' : 'Activate'}>
                                <IconButton
                                  onClick={() => handleToggleActive(market._id, market.isActive)}
                                  size="small"
                                  color={market.isActive ? 'error' : 'success'}
                                >
                                  {market.isActive ? (
                                    <StopIcon fontSize="small" />
                                  ) : (
                                    <PlayArrowIcon fontSize="small" />
                                  )}
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Market">
                                <IconButton
                                  onClick={() => handleDeleteClick(market)}
                                  size="small"
                                  color="error"
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25]}
              component="div"
              count={filteredMarkets.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add Market Dialog */}
      <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Market</DialogTitle>
        <form onSubmit={addMarketFormik.handleSubmit}>
          <DialogContent>
            <DialogContentText sx={{ mb: 3 }}>
              Please fill in the details to create a new market.
            </DialogContentText>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="name"
                  name="name"
                  label="Market Name"
                  value={addMarketFormik.values.name}
                  onChange={addMarketFormik.handleChange}
                  error={addMarketFormik.touched.name && Boolean(addMarketFormik.errors.name)}
                  helperText={
                    (addMarketFormik.touched.name && addMarketFormik.errors.name) ||
                    'Unique identifier (e.g., milan-day)'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="displayName"
                  name="displayName"
                  label="Display Name"
                  value={addMarketFormik.values.displayName}
                  onChange={addMarketFormik.handleChange}
                  error={
                    addMarketFormik.touched.displayName &&
                    Boolean(addMarketFormik.errors.displayName)
                  }
                  helperText={
                    (addMarketFormik.touched.displayName && addMarketFormik.errors.displayName) ||
                    'Name shown to users (e.g., Milan Day)'
                  }
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <TimePicker
                    label="Open Time"
                    value={addMarketFormik.values.openTime}
                    onChange={(newValue) => {
                      addMarketFormik.setFieldValue('openTime', newValue);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        error={
                          addMarketFormik.touched.openTime &&
                          Boolean(addMarketFormik.errors.openTime)
                        }
                        helperText={
                          addMarketFormik.touched.openTime && addMarketFormik.errors.openTime
                        }
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={12} sm={4}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <TimePicker
                    label="Close Time"
                    value={addMarketFormik.values.closeTime}
                    onChange={(newValue) => {
                      addMarketFormik.setFieldValue('closeTime', newValue);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        error={
                          addMarketFormik.touched.closeTime &&
                          Boolean(addMarketFormik.errors.closeTime)
                        }
                        helperText={
                          addMarketFormik.touched.closeTime && addMarketFormik.errors.closeTime
                        }
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={12} sm={4}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <TimePicker
                    label="Result Time"
                    value={addMarketFormik.values.resultTime}
                    onChange={(newValue) => {
                      addMarketFormik.setFieldValue('resultTime', newValue);
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        error={
                          addMarketFormik.touched.resultTime &&
                          Boolean(addMarketFormik.errors.resultTime)
                        }
                        helperText={
                          addMarketFormik.touched.resultTime && addMarketFormik.errors.resultTime
                        }
                      />
                    )}
                  />
                </LocalizationProvider>
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={addMarketFormik.values.isActive}
                      onChange={(e) =>
                        addMarketFormik.setFieldValue('isActive', e.target.checked)
                      }
                      name="isActive"
                      color="primary"
                    />
                  }
                  label="Active Market"
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={addMarketFormik.isSubmitting}
            >
              {addMarketFormik.isSubmitting ? <CircularProgress size={24} /> : 'Add Market'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Market Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Market</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the market "{selectedMarket?.displayName}"? This action
            cannot be undone and will remove all associated data.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteMarket} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Declare Result Dialog */}
      <Dialog open={openResultDialog} onClose={() => setOpenResultDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Declare Result</DialogTitle>
        <form onSubmit={resultFormik.handleSubmit}>
          <DialogContent>
            <DialogContentText sx={{ mb: 3 }}>
              Enter the result number for {selectedMarket?.displayName}.
            </DialogContentText>

            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="resultDate"
                  name="resultDate"
                  label="Result Date"
                  type="date"
                  value={resultFormik.values.resultDate}
                  onChange={resultFormik.handleChange}
                  error={
                    resultFormik.touched.resultDate && Boolean(resultFormik.errors.resultDate)
                  }
                  helperText={resultFormik.touched.resultDate && resultFormik.errors.resultDate}
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  id="resultNumber"
                  name="resultNumber"
                  label="Result Number"
                  value={resultFormik.values.resultNumber}
                  onChange={resultFormik.handleChange}
                  error={
                    resultFormik.touched.resultNumber &&
                    Boolean(resultFormik.errors.resultNumber)
                  }
                  helperText={
                    (resultFormik.touched.resultNumber && resultFormik.errors.resultNumber) ||
                    'Enter a number between 0-999'
                  }
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenResultDialog(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={resultFormik.isSubmitting}
            >
              {resultFormik.isSubmitting ? <CircularProgress size={24} /> : 'Declare Result'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Markets;