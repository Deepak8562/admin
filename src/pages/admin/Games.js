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
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  PlayArrow as PlayArrowIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';

const Games = () => {
  const [games, setGames] = useState([]);
  const [filteredGames, setFilteredGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedGame, setSelectedGame] = useState(null);
  const [showInactive, setShowInactive] = useState(false);

  useEffect(() => {
    fetchGames();
  }, []);

  useEffect(() => {
    filterGames();
  }, [searchTerm, games, showInactive]);

  const fetchGames = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/admin/games');
      setGames(response.data.data);
      setFilteredGames(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching games:', err);
      setError('Failed to load games');
      setLoading(false);
    }
  };

  const filterGames = () => {
    let filtered = games;

    // Filter by active status if needed
    if (!showInactive) {
      filtered = filtered.filter((game) => game.isActive);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (game) =>
          game.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          game.displayName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredGames(filtered);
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
    fetchGames();
  };

  const handleToggleActive = async (gameId, currentStatus) => {
    try {
      await api.put(`/api/admin/games/${gameId}/toggle-status`, {
        isActive: !currentStatus,
      });

      // Update the game in the state
      setGames((prevGames) =>
        prevGames.map((game) =>
          game._id === gameId ? { ...game, isActive: !currentStatus } : game
        )
      );
    } catch (err) {
      console.error('Error toggling game status:', err);
    }
  };

  const handleDeleteClick = (game) => {
    setSelectedGame(game);
    setOpenDeleteDialog(true);
  };

  const handleDeleteGame = async () => {
    if (!selectedGame) return;

    try {
      await api.delete(`/api/admin/games/${selectedGame._id}`);
      setGames((prevGames) => prevGames.filter((game) => game._id !== selectedGame._id));
      setOpenDeleteDialog(false);
      setSelectedGame(null);
    } catch (err) {
      console.error('Error deleting game:', err);
    }
  };

  // Add game form validation schema
  const addGameSchema = Yup.object().shape({
    name: Yup.string().required('Game name is required'),
    displayName: Yup.string().required('Display name is required'),
    description: Yup.string(),
    numberType: Yup.string().required('Number type is required'),
    minNumber: Yup.number().required('Minimum number is required'),
    maxNumber: Yup.number().required('Maximum number is required'),
    rate: Yup.number().required('Rate is required').positive('Rate must be positive'),
    isActive: Yup.boolean(),
  });

  // Add game form
  const addGameFormik = useFormik({
    initialValues: {
      name: '',
      displayName: '',
      description: '',
      numberType: 'single', // single, panna, etc.
      minNumber: 0,
      maxNumber: 9,
      rate: 90, // Default payout rate
      isActive: true,
    },
    validationSchema: addGameSchema,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        const response = await api.post('/api/admin/games', values);
        setGames((prevGames) => [response.data.data, ...prevGames]);
        resetForm();
        setOpenAddDialog(false);
      } catch (err) {
        console.error('Error adding game:', err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Update min/max number based on number type
  useEffect(() => {
    const numberType = addGameFormik.values.numberType;
    if (numberType === 'single') {
      addGameFormik.setFieldValue('minNumber', 0);
      addGameFormik.setFieldValue('maxNumber', 9);
    } else if (numberType === 'jodi') {
      addGameFormik.setFieldValue('minNumber', 0);
      addGameFormik.setFieldValue('maxNumber', 99);
    } else if (numberType === 'panna') {
      addGameFormik.setFieldValue('minNumber', 100);
      addGameFormik.setFieldValue('maxNumber', 999);
    }
  }, [addGameFormik.values.numberType]);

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
        <Typography variant="h4">Game Management</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setOpenAddDialog(true)}
        >
          Add Game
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
              label="Show Inactive Games"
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
                    <TableCell>Number Type</TableCell>
                    <TableCell>Range</TableCell>
                    <TableCell>Rate</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredGames.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        No games found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredGames
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((game) => (
                        <TableRow key={game._id}>
                          <TableCell>{game.name}</TableCell>
                          <TableCell>{game.displayName}</TableCell>
                          <TableCell>
                            <Chip
                              label={game.numberType}
                              color={
                                game.numberType === 'single'
                                  ? 'primary'
                                  : game.numberType === 'jodi'
                                  ? 'secondary'
                                  : 'default'
                              }
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            {game.minNumber} - {game.maxNumber}
                          </TableCell>
                          <TableCell>{game.rate}x</TableCell>
                          <TableCell>
                            <Chip
                              label={game.isActive ? 'Active' : 'Inactive'}
                              color={game.isActive ? 'success' : 'error'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell align="center">
                            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                              <Tooltip title="View Details">
                                <IconButton
                                  component={Link}
                                  to={`/admin/games/${game._id}`}
                                  size="small"
                                >
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit Game">
                                <IconButton
                                  component={Link}
                                  to={`/admin/games/${game._id}/edit`}
                                  size="small"
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title={game.isActive ? 'Deactivate' : 'Activate'}>
                                <IconButton
                                  onClick={() => handleToggleActive(game._id, game.isActive)}
                                  size="small"
                                  color={game.isActive ? 'error' : 'success'}
                                >
                                  {game.isActive ? (
                                    <StopIcon fontSize="small" />
                                  ) : (
                                    <PlayArrowIcon fontSize="small" />
                                  )}
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Game">
                                <IconButton
                                  onClick={() => handleDeleteClick(game)}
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
              count={filteredGames.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add Game Dialog */}
      <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Game</DialogTitle>
        <form onSubmit={addGameFormik.handleSubmit}>
          <DialogContent>
            <DialogContentText sx={{ mb: 3 }}>
              Please fill in the details to create a new game type.
            </DialogContentText>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  id="name"
                  name="name"
                  label="Game Name"
                  value={addGameFormik.values.name}
                  onChange={addGameFormik.handleChange}
                  error={addGameFormik.touched.name && Boolean(addGameFormik.errors.name)}
                  helperText={
                    (addGameFormik.touched.name && addGameFormik.errors.name) ||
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
                  value={addGameFormik.values.displayName}
                  onChange={addGameFormik.handleChange}
                  error={
                    addGameFormik.touched.displayName &&
                    Boolean(addGameFormik.errors.displayName)
                  }
                  helperText={
                    (addGameFormik.touched.displayName && addGameFormik.errors.displayName) ||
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
                  rows={2}
                  value={addGameFormik.values.description}
                  onChange={addGameFormik.handleChange}
                  error={
                    addGameFormik.touched.description &&
                    Boolean(addGameFormik.errors.description)
                  }
                  helperText={
                    (addGameFormik.touched.description && addGameFormik.errors.description) ||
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
                  value={addGameFormik.values.numberType}
                  onChange={addGameFormik.handleChange}
                  error={
                    addGameFormik.touched.numberType &&
                    Boolean(addGameFormik.errors.numberType)
                  }
                  helperText={
                    (addGameFormik.touched.numberType && addGameFormik.errors.numberType) ||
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
                  value={addGameFormik.values.rate}
                  onChange={addGameFormik.handleChange}
                  error={addGameFormik.touched.rate && Boolean(addGameFormik.errors.rate)}
                  helperText={
                    (addGameFormik.touched.rate && addGameFormik.errors.rate) ||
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
                  value={addGameFormik.values.minNumber}
                  onChange={addGameFormik.handleChange}
                  error={
                    addGameFormik.touched.minNumber && Boolean(addGameFormik.errors.minNumber)
                  }
                  helperText={
                    (addGameFormik.touched.minNumber && addGameFormik.errors.minNumber) ||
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
                  value={addGameFormik.values.maxNumber}
                  onChange={addGameFormik.handleChange}
                  error={
                    addGameFormik.touched.maxNumber && Boolean(addGameFormik.errors.maxNumber)
                  }
                  helperText={
                    (addGameFormik.touched.maxNumber && addGameFormik.errors.maxNumber) ||
                    'Maximum allowed number'
                  }
                  disabled={true} // Auto-set based on number type
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={addGameFormik.values.isActive}
                      onChange={(e) =>
                        addGameFormik.setFieldValue('isActive', e.target.checked)
                      }
                      name="isActive"
                      color="primary"
                    />
                  }
                  label="Active Game"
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
              disabled={addGameFormik.isSubmitting}
            >
              {addGameFormik.isSubmitting ? <CircularProgress size={24} /> : 'Add Game'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Game Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Game</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the game "{selectedGame?.displayName}"? This action
            cannot be undone and may affect existing bids and results.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteGame} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Games;