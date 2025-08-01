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
  Grid,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  AttachMoney as AttachMoneyIcon,
  MoneyOff as MoneyOffIcon,
  FilterList as FilterListIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import api from '../../services/api';

// Tab panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`transaction-tabpanel-${index}`}
      aria-labelledby={`transaction-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

const Transactions = () => {
  const [tabValue, setTabValue] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openApproveDialog, setOpenApproveDialog] = useState(false);
  const [openRejectDialog, setOpenRejectDialog] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [stats, setStats] = useState({
    totalDeposits: 0,
    totalWithdrawals: 0,
    pendingDeposits: 0,
    pendingWithdrawals: 0,
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    filterTransactions();
  }, [searchTerm, transactions, filterType, filterStatus, dateRange, tabValue]);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/admin/transactions');
      setTransactions(response.data.data);
      setFilteredTransactions(response.data.data);

      // Calculate transaction statistics
      const stats = response.data.data.reduce(
        (acc, transaction) => {
          if (transaction.type === 'deposit') {
            acc.totalDeposits += transaction.amount;
            if (transaction.status === 'pending') {
              acc.pendingDeposits += transaction.amount;
            }
          } else if (transaction.type === 'withdrawal') {
            acc.totalWithdrawals += transaction.amount;
            if (transaction.status === 'pending') {
              acc.pendingWithdrawals += transaction.amount;
            }
          }
          return acc;
        },
        { totalDeposits: 0, totalWithdrawals: 0, pendingDeposits: 0, pendingWithdrawals: 0 }
      );

      setStats(stats);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching transactions:', err);
      setError('Failed to load transactions');
      setLoading(false);
    }
  };

  const filterTransactions = () => {
    let filtered = transactions;

    // Filter by tab (transaction type)
    if (tabValue === 1) {
      filtered = filtered.filter((transaction) => transaction.type === 'deposit');
    } else if (tabValue === 2) {
      filtered = filtered.filter((transaction) => transaction.type === 'withdrawal');
    }

    // Filter by transaction type if not already filtered by tab
    if (tabValue === 0 && filterType !== 'all') {
      filtered = filtered.filter((transaction) => transaction.type === filterType);
    }

    // Filter by status
    if (filterStatus !== 'all') {
      filtered = filtered.filter((transaction) => transaction.status === filterStatus);
    }

    // Filter by date range
    if (dateRange.startDate) {
      const startDate = new Date(dateRange.startDate);
      filtered = filtered.filter(
        (transaction) => new Date(transaction.createdAt) >= startDate
      );
    }

    if (dateRange.endDate) {
      const endDate = new Date(dateRange.endDate);
      endDate.setHours(23, 59, 59, 999); // End of the day
      filtered = filtered.filter((transaction) => new Date(transaction.createdAt) <= endDate);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (transaction) =>
          transaction.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          transaction.user?.mobile?.includes(searchTerm) ||
          transaction.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          transaction.paymentDetails?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredTransactions(filtered);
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
    fetchTransactions();
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    setPage(0);
  };

  const handleViewTransaction = (transaction) => {
    setSelectedTransaction(transaction);
    setOpenViewDialog(true);
  };

  const handleApproveClick = (transaction) => {
    setSelectedTransaction(transaction);
    setOpenApproveDialog(true);
  };

  const handleRejectClick = (transaction) => {
    setSelectedTransaction(transaction);
    setRejectReason('');
    setOpenRejectDialog(true);
  };

  const handleApproveTransaction = async () => {
    if (!selectedTransaction) return;

    try {
      await api.put(`/api/admin/transactions/${selectedTransaction._id}/approve`);
      // Update the transaction in the state
      setTransactions((prevTransactions) =>
        prevTransactions.map((transaction) =>
          transaction._id === selectedTransaction._id
            ? { ...transaction, status: 'completed' }
            : transaction
        )
      );
      setOpenApproveDialog(false);
      setSelectedTransaction(null);
    } catch (err) {
      console.error('Error approving transaction:', err);
    }
  };

  const handleRejectTransaction = async () => {
    if (!selectedTransaction) return;

    try {
      await api.put(`/api/admin/transactions/${selectedTransaction._id}/reject`, {
        reason: rejectReason,
      });
      // Update the transaction in the state
      setTransactions((prevTransactions) =>
        prevTransactions.map((transaction) =>
          transaction._id === selectedTransaction._id
            ? { ...transaction, status: 'rejected', rejectReason }
            : transaction
        )
      );
      setOpenRejectDialog(false);
      setSelectedTransaction(null);
      setRejectReason('');
    } catch (err) {
      console.error('Error rejecting transaction:', err);
    }
  };

  const getStatusChip = (status) => {
    switch (status) {
      case 'completed':
        return <Chip label="Completed" color="success" size="small" />;
      case 'pending':
        return <Chip label="Pending" color="warning" size="small" />;
      case 'rejected':
        return <Chip label="Rejected" color="error" size="small" />;
      default:
        return <Chip label={status} size="small" />;
    }
  };

  const getTypeChip = (type) => {
    switch (type) {
      case 'deposit':
        return (
          <Chip
            icon={<AttachMoneyIcon />}
            label="Deposit"
            color="primary"
            variant="outlined"
            size="small"
          />
        );
      case 'withdrawal':
        return (
          <Chip
            icon={<MoneyOffIcon />}
            label="Withdrawal"
            color="secondary"
            variant="outlined"
            size="small"
          />
        );
      default:
        return <Chip label={type} size="small" />;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Transaction Management
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={6} sm={3}>
          <Paper
            elevation={3}
            sx={{ p: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}
          >
            <Typography variant="h6">₹{stats.totalDeposits.toFixed(2)}</Typography>
            <Typography variant="body2">Total Deposits</Typography>
          </Paper>
        </Grid>

        <Grid item xs={6} sm={3}>
          <Paper
            elevation={3}
            sx={{ p: 2, bgcolor: 'secondary.light', color: 'secondary.contrastText' }}
          >
            <Typography variant="h6">₹{stats.totalWithdrawals.toFixed(2)}</Typography>
            <Typography variant="body2">Total Withdrawals</Typography>
          </Paper>
        </Grid>

        <Grid item xs={6} sm={3}>
          <Paper
            elevation={3}
            sx={{ p: 2, bgcolor: 'warning.light', color: 'warning.contrastText' }}
          >
            <Typography variant="h6">₹{stats.pendingDeposits.toFixed(2)}</Typography>
            <Typography variant="body2">Pending Deposits</Typography>
          </Paper>
        </Grid>

        <Grid item xs={6} sm={3}>
          <Paper
            elevation={3}
            sx={{ p: 2, bgcolor: 'error.light', color: 'error.contrastText' }}
          >
            <Typography variant="h6">₹{stats.pendingWithdrawals.toFixed(2)}</Typography>
            <Typography variant="body2">Pending Withdrawals</Typography>
          </Paper>
        </Grid>
      </Grid>

      <Paper elevation={3} sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          indicatorColor="primary"
          textColor="primary"
          variant="fullWidth"
        >
          <Tab label="All Transactions" />
          <Tab label="Deposits" />
          <Tab label="Withdrawals" />
        </Tabs>

        <Box sx={{ p: 2 }}>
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
              placeholder="Search transactions"
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={handleSearchChange}
              sx={{ flexGrow: 1, maxWidth: '300px' }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {tabValue === 0 && (
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel id="filter-type-label">Type</InputLabel>
                  <Select
                    labelId="filter-type-label"
                    id="filter-type"
                    value={filterType}
                    label="Type"
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <MenuItem value="all">All Types</MenuItem>
                    <MenuItem value="deposit">Deposits</MenuItem>
                    <MenuItem value="withdrawal">Withdrawals</MenuItem>
                  </Select>
                </FormControl>
              )}

              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel id="filter-status-label">Status</InputLabel>
                <Select
                  labelId="filter-status-label"
                  id="filter-status"
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="From Date"
                type="date"
                size="small"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />

              <TextField
                label="To Date"
                type="date"
                size="small"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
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

          <TabPanel value={tabValue} index={0}>
            {renderTransactionsTable()}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            {renderTransactionsTable()}
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            {renderTransactionsTable()}
          </TabPanel>
        </Box>
      </Paper>

      {/* View Transaction Dialog */}
      <Dialog open={openViewDialog} onClose={() => setOpenViewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Transaction Details</DialogTitle>
        <DialogContent>
          {selectedTransaction && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Transaction ID
                </Typography>
                <Typography variant="body1">{selectedTransaction._id}</Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Reference ID
                </Typography>
                <Typography variant="body1">
                  {selectedTransaction.transactionId || 'N/A'}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  User
                </Typography>
                <Typography variant="body1">
                  <Link to={`/admin/users/${selectedTransaction.user?._id}`}>
                    {selectedTransaction.user?.name} ({selectedTransaction.user?.mobile})
                  </Link>
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Amount
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  ₹{selectedTransaction.amount}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Type
                </Typography>
                <Typography variant="body1">{getTypeChip(selectedTransaction.type)}</Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Typography variant="body1">{getStatusChip(selectedTransaction.status)}</Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Created At
                </Typography>
                <Typography variant="body1">
                  {format(new Date(selectedTransaction.createdAt), 'dd MMM yyyy, HH:mm:ss')}
                </Typography>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Updated At
                </Typography>
                <Typography variant="body1">
                  {format(new Date(selectedTransaction.updatedAt), 'dd MMM yyyy, HH:mm:ss')}
                </Typography>
              </Grid>

              {selectedTransaction.status === 'rejected' && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Rejection Reason
                  </Typography>
                  <Typography variant="body1" color="error">
                    {selectedTransaction.rejectReason || 'No reason provided'}
                  </Typography>
                </Grid>
              )}

              <Grid item xs={12}>
                <Typography variant="subtitle2" color="text.secondary">
                  Payment Details
                </Typography>
                <Typography variant="body1">
                  {selectedTransaction.paymentDetails || 'No details provided'}
                </Typography>
              </Grid>

              {selectedTransaction.paymentScreenshot && (
                <Grid item xs={12}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Payment Screenshot
                  </Typography>
                  <Box sx={{ mt: 1, maxWidth: '100%', overflow: 'hidden' }}>
                    <img
                      src={selectedTransaction.paymentScreenshot}
                      alt="Payment Screenshot"
                      style={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'contain' }}
                    />
                  </Box>
                </Grid>
              )}

              {selectedTransaction.status === 'pending' && (
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<CheckCircleIcon />}
                      onClick={() => {
                        setOpenViewDialog(false);
                        handleApproveClick(selectedTransaction);
                      }}
                    >
                      Approve Transaction
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      startIcon={<CancelIcon />}
                      onClick={() => {
                        setOpenViewDialog(false);
                        handleRejectClick(selectedTransaction);
                      }}
                    >
                      Reject Transaction
                    </Button>
                  </Box>
                </Grid>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Approve Transaction Dialog */}
      <Dialog open={openApproveDialog} onClose={() => setOpenApproveDialog(false)}>
        <DialogTitle>Approve Transaction</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to approve this {selectedTransaction?.type} transaction of ₹
            {selectedTransaction?.amount} for {selectedTransaction?.user?.name}?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenApproveDialog(false)}>Cancel</Button>
          <Button onClick={handleApproveTransaction} color="success" variant="contained">
            Approve
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Transaction Dialog */}
      <Dialog open={openRejectDialog} onClose={() => setOpenRejectDialog(false)}>
        <DialogTitle>Reject Transaction</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Are you sure you want to reject this {selectedTransaction?.type} transaction of ₹
            {selectedTransaction?.amount} for {selectedTransaction?.user?.name}?
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="reason"
            label="Rejection Reason"
            type="text"
            fullWidth
            variant="outlined"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenRejectDialog(false)}>Cancel</Button>
          <Button onClick={handleRejectTransaction} color="error" variant="contained">
            Reject
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );

  function renderTransactionsTable() {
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

    return (
      <>
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredTransactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    No transactions found
                  </TableCell>
                </TableRow>
              ) : (
                filteredTransactions
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((transaction) => (
                    <TableRow key={transaction._id}>
                      <TableCell>
                        <Link to={`/admin/users/${transaction.user?._id}`}>
                          {transaction.user?.name || 'Unknown'}
                        </Link>
                        <Typography variant="caption" display="block">
                          {transaction.user?.mobile || 'No mobile'}
                        </Typography>
                      </TableCell>
                      <TableCell>₹{transaction.amount}</TableCell>
                      <TableCell>{getTypeChip(transaction.type)}</TableCell>
                      <TableCell>{getStatusChip(transaction.status)}</TableCell>
                      <TableCell>
                        {format(new Date(transaction.createdAt), 'dd MMM yyyy, HH:mm')}
                      </TableCell>
                      <TableCell align="center">
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                          <Tooltip title="View Details">
                            <IconButton
                              size="small"
                              onClick={() => handleViewTransaction(transaction)}
                            >
                              <VisibilityIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          {transaction.status === 'pending' && (
                            <>
                              <Tooltip title="Approve">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() => handleApproveClick(transaction)}
                                >
                                  <CheckCircleIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Reject">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleRejectClick(transaction)}
                                >
                                  <CancelIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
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
          count={filteredTransactions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </>
    );
  }
};

export default Transactions;