import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  CircularProgress,
  Alert,
  Grid,
  Breadcrumbs,
  Chip,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  PlayArrow as PlayArrowIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import { format } from 'date-fns';

const GameDetail = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [game, setGame] = useState(null);
  const [bids, setBids] = useState([]);
  const [filteredBids, setFilteredBids] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [bidStats, setBidStats] = useState({
    totalBids: 0,
    totalAmount: 0,
    wonBids: 0,
    wonAmount: 0,
  });

  useEffect(() => {
    fetchGame();
    fetchBids();
  }, [id]);

  useEffect(() => {
    filterBids();
  }, [searchTerm, bids]);

  const fetchGame = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/api/admin/games/${id}`);
      setGame(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching game:', err);
      setError('Failed to load game details');
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    try {
      const response = await api.get(`/api/admin/games/${id}/bids`);
      setBids(response.data.data);
      setFilteredBids(response.data.data);

      // Calculate bid statistics
      const stats = response.data.data.reduce(
        (acc, bid) => {
          acc.totalBids += 1;
          acc.totalAmount += bid.amount;

          if (bid.status === 'won') {
            acc.wonBids += 1;
            acc.wonAmount += bid.amount * (game?.rate || 0);
          }

          return acc;
        },
        { totalBids: 0, totalAmount: 0, wonBids: 0, wonAmount: 0 }
      );

      setBidStats(stats);
    } catch (err) {
      console.error('Error fetching bids:', err);
    }
  };

  const filterBids = () => {
    if (!searchTerm) {
      setFilteredBids(bids);
      return;
    }

    const filtered = bids.filter(
      (bid) =>
        bid.number.toString().includes(searchTerm) ||
        bid.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bid.user?.mobile?.includes(searchTerm)
    );

    setFilteredBids(filtered);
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
    fetchBids();
  };

  const handleToggleActive = async () => {
    if (!game) return;

    try {
      await api.put(`/api/admin/games/${id}/toggle-status`, {
        isActive: !game.isActive,
      });

      // Update the game in the state
      setGame((prevGame) => ({
        ...prevGame,
        isActive: !prevGame.isActive,
      }));
    } catch (err) {
      console.error('Error toggling game status:', err);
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

  if (error && !game) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
        <Button component={Link} to="/admin/games" variant="outlined" sx={{ mt: 2 }}>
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
        <Typography color="text.primary">{game?.displayName}</Typography>
      </Breadcrumbs>

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 3,
        }}
      >
        <Typography variant="h4">{game?.displayName}</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color={game?.isActive ? 'error' : 'success'}
            startIcon={game?.isActive ? <StopIcon /> : <PlayArrowIcon />}
            onClick={handleToggleActive}
          >
            {game?.isActive ? 'Deactivate' : 'Activate'}
          </Button>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<EditIcon />}
            component={Link}
            to={`/admin/games/${id}/edit`}
          >
            Edit Game
          </Button>
          <Button variant="outlined" component={Link} to="/admin/games">
            Back to Games
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Game Details
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Game ID
                </Typography>
                <Typography variant="body1">{game?._id}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Chip
                  label={game?.isActive ? 'Active' : 'Inactive'}
                  color={game?.isActive ? 'success' : 'error'}
                  size="small"
                />
              </Grid>

              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Internal Name
                </Typography>
                <Typography variant="body1">{game?.name}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Display Name
                </Typography>
                <Typography variant="body1">{game?.displayName}</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Number Type
                </Typography>
                <Chip
                  label={game?.numberType}
                  color={
                    game?.numberType === 'single'
                      ? 'primary'
                      : game?.numberType === 'jodi'
                      ? 'secondary'
                      : 'default'
                  }
                  size="small"
                />
              </Grid>

              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Payout Rate
                </Typography>
                <Typography variant="body1">{game?.rate}x</Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Number Range
                </Typography>
                <Typography variant="body1">
                  {game?.minNumber} - {game?.maxNumber}
                </Typography>
              </Grid>

              <Grid item xs={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created At
                </Typography>
                <Typography variant="body1">
                  {game?.createdAt
                    ? format(new Date(game.createdAt), 'dd MMM yyyy, HH:mm')
                    : 'N/A'}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Description
                </Typography>
                <Typography variant="body1">{game?.description || 'No description'}</Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Bid Statistics
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={6} sm={3}>
                <Paper
                  elevation={1}
                  sx={{ p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}
                >
                  <Typography variant="h6">{bidStats.totalBids}</Typography>
                  <Typography variant="body2">Total Bids</Typography>
                </Paper>
              </Grid>

              <Grid item xs={6} sm={3}>
                <Paper
                  elevation={1}
                  sx={{ p: 2, bgcolor: 'secondary.light', color: 'secondary.contrastText' }}
                >
                  <Typography variant="h6">₹{bidStats.totalAmount}</Typography>
                  <Typography variant="body2">Total Amount</Typography>
                </Paper>
              </Grid>

              <Grid item xs={6} sm={3}>
                <Paper
                  elevation={1}
                  sx={{ p: 2, bgcolor: 'success.light', color: 'success.contrastText' }}
                >
                  <Typography variant="h6">{bidStats.wonBids}</Typography>
                  <Typography variant="body2">Won Bids</Typography>
                </Paper>
              </Grid>

              <Grid item xs={6} sm={3}>
                <Paper
                  elevation={1}
                  sx={{ p: 2, bgcolor: 'error.light', color: 'error.contrastText' }}
                >
                  <Typography variant="h6">₹{bidStats.wonAmount}</Typography>
                  <Typography variant="body2">Payout Amount</Typography>
                </Paper>
              </Grid>
            </Grid>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant="h6">Recent Bids</Typography>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  placeholder="Search bids"
                  variant="outlined"
                  size="small"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={handleRefresh}
                  size="small"
                >
                  Refresh
                </Button>
              </Box>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Number</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Market</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredBids.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        No bids found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredBids
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((bid) => (
                        <TableRow key={bid._id}>
                          <TableCell>
                            <Tooltip title={bid.user?.mobile || 'Unknown'}>
                              <span>{bid.user?.name || 'Unknown User'}</span>
                            </Tooltip>
                          </TableCell>
                          <TableCell>{bid.number}</TableCell>
                          <TableCell>₹{bid.amount}</TableCell>
                          <TableCell>{bid.market?.name || 'Unknown'}</TableCell>
                          <TableCell>
                            {bid.createdAt
                              ? format(new Date(bid.createdAt), 'dd MMM yyyy, HH:mm')
                              : 'N/A'}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={bid.status}
                              color={
                                bid.status === 'won'
                                  ? 'success'
                                  : bid.status === 'lost'
                                  ? 'error'
                                  : 'default'
                              }
                              size="small"
                            />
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
              count={filteredBids.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default GameDetail;