import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  Grid,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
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
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  ArrowBack as ArrowBackIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Gavel as GavelIcon,
  AccessTime as AccessTimeIcon,
  EventNote as EventNoteIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import api from '../../services/api';

// Tab panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`market-tabpanel-${index}`}
      aria-labelledby={`market-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

const MarketDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [market, setMarket] = useState(null);
  const [bids, setBids] = useState([]);
  const [filteredBids, setFilteredBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openToggleDialog, setOpenToggleDialog] = useState(false);
  const [openDeclareResultDialog, setOpenDeclareResultDialog] = useState(false);
  const [resultNumber, setResultNumber] = useState('');
  const [bidStats, setBidStats] = useState({
    totalBids: 0,
    totalAmount: 0,
    pendingBids: 0,
    pendingAmount: 0,
  });

  useEffect(() => {
    fetchMarketDetails();
    fetchBids();
  }, [id]);

  useEffect(() => {
    filterBids();
  }, [searchTerm, bids, tabValue]);

  const fetchMarketDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(`/api/admin/markets/${id}`);
      setMarket(response.data.data);
    } catch (err) {
      console.error('Error fetching market details:', err);
      setError('Failed to load market details');
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    try {
      const response = await api.get(`/api/admin/markets/${id}/bids`);
      setBids(response.data.data);
      setFilteredBids(response.data.data);

      // Calculate bid statistics
      const stats = response.data.data.reduce(
        (acc, bid) => {
          acc.totalBids++;
          acc.totalAmount += bid.amount;

          if (bid.status === 'pending') {
            acc.pendingBids++;
            acc.pendingAmount += bid.amount;
          }

          return acc;
        },
        { totalBids: 0, totalAmount: 0, pendingBids: 0, pendingAmount: 0 }
      );

      setBidStats(stats);
    } catch (err) {
      console.error('Error fetching bids:', err);
    }
  };

  const filterBids = () => {
    let filtered = bids;

    // Filter by tab (bid status)
    if (tabValue === 1) {
      filtered = filtered.filter((bid) => bid.status === 'pending');
    } else if (tabValue === 2) {
      filtered = filtered.filter((bid) => bid.status === 'won');
    } else if (tabValue === 3) {
      filtered = filtered.filter((bid) => bid.status === 'lost');
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (bid) =>
          bid.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bid.user?.mobile?.includes(searchTerm) ||
          bid.game?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bid.number?.toString().includes(searchTerm)
      );
    }

    setFilteredBids(filtered);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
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
    fetchMarketDetails();
    fetchBids();
  };

  const handleDeleteClick = () => {
    setOpenDeleteDialog(true);
  };

  const handleDeleteMarket = async () => {
    try {
      await api.delete(`/api/admin/markets/${id}`);
      setOpenDeleteDialog(false);
      navigate('/admin/markets');
    } catch (err) {
      console.error('Error deleting market:', err);
      setError('Failed to delete market');
      setOpenDeleteDialog(false);
    }
  };

  const handleToggleClick = () => {
    setOpenToggleDialog(true);
  };

  const handleToggleActive = async () => {
    try {
      const response = await api.put(`/api/admin/markets/${id}/toggle-active`);
      setMarket(response.data.data);
      setOpenToggleDialog(false);
    } catch (err) {
      console.error('Error toggling market status:', err);
      setError('Failed to update market status');
      setOpenToggleDialog(false);
    }
  };

  const handleDeclareResultClick = () => {
    setResultNumber('');
    setOpenDeclareResultDialog(true);
  };

  const handleDeclareResult = async () => {
    try {
      const response = await api.post(`/api/admin/markets/${id}/declare-result`, {
        resultNumber,
      });
      setMarket(response.data.data);
      setOpenDeclareResultDialog(false);
      // Refresh bids to update their status
      fetchBids();
    } catch (err) {
      console.error('Error declaring result:', err);
      setError('Failed to declare result');
      setOpenDeclareResultDialog(false);
    }
  };

  const getStatusChip = (status) => {
    switch (status) {
      case 'open':
        return <Chip label="Open" color="success" size="small" />;
      case 'closed':
        return <Chip label="Closed" color="error" size="small" />;
      case 'upcoming':
        return <Chip label="Upcoming" color="warning" size="small" />;
      case 'resulted':
        return <Chip label="Resulted" color="info" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  const getBidStatusChip = (status) => {
    switch (status) {
      case 'pending':
        return <Chip label="Pending" color="warning" size="small" />;
      case 'won':
        return <Chip label="Won" color="success" size="small" />;
      case 'lost':
        return <Chip label="Lost" color="error" size="small" />;
      default:
        return <Chip label={status} size="small" />;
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

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  if (!market) {
    return <Alert severity="error">Market not found</Alert>;
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Button
          component={Link}
          to="/admin/markets"
          startIcon={<ArrowBackIcon />}
          sx={{ mr: 2 }}
        >
          Back to Markets
        </Button>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Market Details
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<RefreshIcon />}
            onClick={handleRefresh}
          >
            Refresh
          </Button>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<EditIcon />}
            component={Link}
            to={`/admin/markets/edit/${id}`}
          >
            Edit
          </Button>
          {market.status === 'open' && (
            <Button
              variant="contained"
              color="info"
              startIcon={<GavelIcon />}
              onClick={handleDeclareResultClick}
            >
              Declare Result
            </Button>
          )}
          <Button
            variant="outlined"
            color={market.active ? 'warning' : 'success'}
            onClick={handleToggleClick}
          >
            {market.active ? 'Deactivate' : 'Activate'}
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDeleteClick}
          >
            Delete
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Market Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  ID
                </Typography>
                <Typography variant="body1">{market._id}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  {getStatusChip(market.status)}
                  <Box sx={{ ml: 2 }}>
                    {market.active ? (
                      <Chip label="Active" color="success" size="small" />
                    ) : (
                      <Chip label="Inactive" color="default" size="small" />
                    )}
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Name
                </Typography>
                <Typography variant="body1">{market.name}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Display Name
                </Typography>
                <Typography variant="body1">{market.displayName}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Open Time
                </Typography>
                <Typography variant="body1">{market.openTime}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Close Time
                </Typography>
                <Typography variant="body1">{market.closeTime}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Result Time
                </Typography>
                <Typography variant="body1">{market.resultTime}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Days
                </Typography>
                <Typography variant="body1">
                  {market.days?.join(', ') || 'All days'}
                </Typography>
              </Grid>
              {market.resultNumber && (
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Result Number
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                    {market.resultNumber}
                  </Typography>
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created At
                </Typography>
                <Typography variant="body1">
                  {format(new Date(market.createdAt), 'dd MMM yyyy, HH:mm:ss')}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Updated At
                </Typography>
                <Typography variant="body1">
                  {format(new Date(market.updatedAt), 'dd MMM yyyy, HH:mm:ss')}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Bid Statistics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={6}>
                <Paper
                  elevation={2}
                  sx={{ p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}
                >
                  <Typography variant="h6">{bidStats.totalBids}</Typography>
                  <Typography variant="body2">Total Bids</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper
                  elevation={2}
                  sx={{ p: 2, bgcolor: 'secondary.light', color: 'secondary.contrastText' }}
                >
                  <Typography variant="h6">₹{bidStats.totalAmount.toFixed(2)}</Typography>
                  <Typography variant="body2">Total Amount</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper
                  elevation={2}
                  sx={{ p: 2, bgcolor: 'warning.light', color: 'warning.contrastText' }}
                >
                  <Typography variant="h6">{bidStats.pendingBids}</Typography>
                  <Typography variant="body2">Pending Bids</Typography>
                </Paper>
              </Grid>
              <Grid item xs={6}>
                <Paper
                  elevation={2}
                  sx={{ p: 2, bgcolor: 'error.light', color: 'error.contrastText' }}
                >
                  <Typography variant="h6">₹{bidStats.pendingAmount.toFixed(2)}</Typography>
                  <Typography variant="body2">Pending Amount</Typography>
                </Paper>
              </Grid>
            </Grid>

            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Market Schedule
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <AccessTimeIcon color="primary" sx={{ mr: 1 }} />
                    <Typography variant="body1">
                      <strong>Open Time:</strong> {market.openTime}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <AccessTimeIcon color="error" sx={{ mr: 1 }} />
                    <Typography variant="body1">
                      <strong>Close Time:</strong> {market.closeTime}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <AccessTimeIcon color="success" sx={{ mr: 1 }} />
                    <Typography variant="body1">
                      <strong>Result Time:</strong> {market.resultTime}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <EventNoteIcon color="info" sx={{ mr: 1 }} />
                    <Typography variant="body1">
                      <strong>Active Days:</strong> {market.days?.join(', ') || 'All days'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper elevation={3} sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Bids
            </Typography>

            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={tabValue}
                onChange={handleTabChange}
                indicatorColor="primary"
                textColor="primary"
              >
                <Tab label="All Bids" />
                <Tab label="Pending" />
                <Tab label="Won" />
                <Tab label="Lost" />
              </Tabs>
            </Box>

            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                my: 2,
              }}
            >
              <TextField
                placeholder="Search bids"
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={handleSearchChange}
                sx={{ width: '300px' }}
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
                disabled={loading}
              >
                Refresh
              </Button>
            </Box>

            <TabPanel value={tabValue} index={0}>
              {renderBidsTable()}
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
              {renderBidsTable()}
            </TabPanel>
            <TabPanel value={tabValue} index={2}>
              {renderBidsTable()}
            </TabPanel>
            <TabPanel value={tabValue} index={3}>
              {renderBidsTable()}
            </TabPanel>
          </Paper>
        </Grid>
      </Grid>

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Market</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the market "{market.name}"? This action cannot be undone
            and will remove all associated bids and results.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteMarket} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toggle Active Status Dialog */}
      <Dialog open={openToggleDialog} onClose={() => setOpenToggleDialog(false)}>
        <DialogTitle>{market.active ? 'Deactivate' : 'Activate'} Market</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to {market.active ? 'deactivate' : 'activate'} the market "
            {market.name}"?
            {market.active
              ? ' This will hide the market from users.'
              : ' This will make the market visible to users.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenToggleDialog(false)}>Cancel</Button>
          <Button
            onClick={handleToggleActive}
            color={market.active ? 'warning' : 'success'}
            variant="contained"
          >
            {market.active ? 'Deactivate' : 'Activate'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Declare Result Dialog */}
      <Dialog
        open={openDeclareResultDialog}
        onClose={() => setOpenDeclareResultDialog(false)}
      >
        <DialogTitle>Declare Result</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Enter the result number for market "{market.name}". This will close the market and
            process all pending bids.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="resultNumber"
            label="Result Number"
            type="text"
            fullWidth
            variant="outlined"
            value={resultNumber}
            onChange={(e) => setResultNumber(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeclareResultDialog(false)}>Cancel</Button>
          <Button
            onClick={handleDeclareResult}
            color="primary"
            variant="contained"
            disabled={!resultNumber}
          >
            Declare Result
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  function renderBidsTable() {
    if (filteredBids.length === 0) {
      return (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="body1">No bids found</Typography>
        </Box>
      );
    }

    return (
      <>
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Game</TableCell>
                <TableCell>Number</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Potential Payout</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBids
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((bid) => (
                  <TableRow key={bid._id}>
                    <TableCell>
                      <Link to={`/admin/users/${bid.user?._id}`}>
                        {bid.user?.name || 'Unknown'}
                      </Link>
                      <Typography variant="caption" display="block">
                        {bid.user?.mobile || 'No mobile'}
                      </Typography>
                    </TableCell>
                    <TableCell>{bid.game?.name || 'Unknown Game'}</TableCell>
                    <TableCell>{bid.number}</TableCell>
                    <TableCell>₹{bid.amount}</TableCell>
                    <TableCell>
                      ₹{(bid.amount * (bid.game?.rate || 0)).toFixed(2)}
                    </TableCell>
                    <TableCell>{getBidStatusChip(bid.status)}</TableCell>
                    <TableCell>
                      {format(new Date(bid.createdAt), 'dd MMM yyyy, HH:mm')}
                    </TableCell>
                  </TableRow>
                ))}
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
      </>
    );
  }
};

export default MarketDetail;