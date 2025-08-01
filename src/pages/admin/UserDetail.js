import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Divider,
  Button,
  Chip,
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
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  InputAdornment,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import api from '../../services/api';

// TabPanel component for tab content
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`user-tabpanel-${index}`}
      aria-labelledby={`user-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const UserDetail = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  
  // Bids state
  const [bids, setBids] = useState([]);
  const [bidsLoading, setBidsLoading] = useState(false);
  const [bidsError, setBidsError] = useState(null);
  const [bidsPage, setBidsPage] = useState(0);
  const [bidsRowsPerPage, setBidsRowsPerPage] = useState(5);
  const [bidSearchTerm, setBidSearchTerm] = useState('');
  const [filteredBids, setFilteredBids] = useState([]);
  
  // Transactions state
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactionsError, setTransactionsError] = useState(null);
  const [transactionsPage, setTransactionsPage] = useState(0);
  const [transactionsRowsPerPage, setTransactionsRowsPerPage] = useState(5);
  const [transactionSearchTerm, setTransactionSearchTerm] = useState('');
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  
  // Wallet adjustment dialog
  const [openWalletDialog, setOpenWalletDialog] = useState(false);
  const [walletAdjustmentType, setWalletAdjustmentType] = useState('add'); // 'add' or 'deduct'
  
  // Delete user dialog
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  useEffect(() => {
    if (tabValue === 1 && bids.length === 0) {
      fetchUserBids();
    } else if (tabValue === 2 && transactions.length === 0) {
      fetchUserTransactions();
    }
  }, [tabValue]);

  useEffect(() => {
    // Filter bids based on search term
    if (bids.length > 0) {
      const filtered = bids.filter(bid => 
        bid.marketName.toLowerCase().includes(bidSearchTerm.toLowerCase()) ||
        bid.gameType.toLowerCase().includes(bidSearchTerm.toLowerCase()) ||
        bid.bidNumber.toString().includes(bidSearchTerm)
      );
      setFilteredBids(filtered);
    }
  }, [bidSearchTerm, bids]);

  useEffect(() => {
    // Filter transactions based on search term
    if (transactions.length > 0) {
      const filtered = transactions.filter(transaction => 
        transaction.type.toLowerCase().includes(transactionSearchTerm.toLowerCase()) ||
        transaction.status.toLowerCase().includes(transactionSearchTerm.toLowerCase()) ||
        (transaction.description && transaction.description.toLowerCase().includes(transactionSearchTerm.toLowerCase()))
      );
      setFilteredTransactions(filtered);
    }
  }, [transactionSearchTerm, transactions]);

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

  const fetchUserBids = async () => {
    setBidsLoading(true);
    setBidsError(null);
    try {
      const response = await api.get(`/api/admin/users/${userId}/bids`);
      setBids(response.data.data);
      setFilteredBids(response.data.data);
      setBidsLoading(false);
    } catch (err) {
      console.error('Error fetching user bids:', err);
      setBidsError('Failed to load user bids');
      setBidsLoading(false);
    }
  };

  const fetchUserTransactions = async () => {
    setTransactionsLoading(true);
    setTransactionsError(null);
    try {
      const response = await api.get(`/api/admin/users/${userId}/transactions`);
      setTransactions(response.data.data);
      setFilteredTransactions(response.data.data);
      setTransactionsLoading(false);
    } catch (err) {
      console.error('Error fetching user transactions:', err);
      setTransactionsError('Failed to load user transactions');
      setTransactionsLoading(false);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleToggleActive = async () => {
    try {
      await api.put(`/api/admin/users/${userId}/toggle-status`, {
        isActive: !user.isActive,
      });
      setUser({ ...user, isActive: !user.isActive });
    } catch (err) {
      console.error('Error toggling user status:', err);
    }
  };

  const handleDeleteUser = async () => {
    try {
      await api.delete(`/api/admin/users/${userId}`);
      navigate('/admin/users');
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  // Wallet adjustment form validation schema
  const walletAdjustmentSchema = Yup.object().shape({
    amount: Yup.number()
      .required('Amount is required')
      .positive('Amount must be positive')
      .max(100000, 'Amount cannot exceed ₹100,000'),
    description: Yup.string().required('Description is required'),
  });

  // Wallet adjustment form
  const walletAdjustmentFormik = useFormik({
    initialValues: {
      amount: '',
      description: '',
    },
    validationSchema: walletAdjustmentSchema,
    onSubmit: async (values, { resetForm, setSubmitting }) => {
      try {
        const response = await api.post(`/api/admin/users/${userId}/wallet-adjustment`, {
          amount: walletAdjustmentType === 'add' ? values.amount : -values.amount,
          description: values.description,
        });
        
        // Update user data with new wallet balance
        setUser({ ...user, walletBalance: response.data.data.newBalance });
        
        // Refresh transactions if that tab is active
        if (tabValue === 2) {
          fetchUserTransactions();
        }
        
        resetForm();
        setOpenWalletDialog(false);
      } catch (err) {
        console.error('Error adjusting wallet balance:', err);
      } finally {
        setSubmitting(false);
      }
    },
  });

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Handle bid pagination
  const handleBidsChangePage = (event, newPage) => {
    setBidsPage(newPage);
  };

  const handleBidsChangeRowsPerPage = (event) => {
    setBidsRowsPerPage(parseInt(event.target.value, 10));
    setBidsPage(0);
  };

  // Handle transaction pagination
  const handleTransactionsChangePage = (event, newPage) => {
    setTransactionsPage(newPage);
  };

  const handleTransactionsChangeRowsPerPage = (event) => {
    setTransactionsRowsPerPage(parseInt(event.target.value, 10));
    setTransactionsPage(0);
  };

  // Open wallet adjustment dialog
  const openWalletAdjustment = (type) => {
    setWalletAdjustmentType(type);
    walletAdjustmentFormik.resetForm();
    setOpenWalletDialog(true);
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

  if (error) {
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

  if (!user) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="warning">User not found</Alert>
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
          to="/admin/users"
          sx={{ mr: 2 }}
        >
          Back
        </Button>
        <Typography variant="h4">User Details</Typography>
      </Box>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="h5" gutterBottom>
                {user.name}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                User ID: {user._id}
              </Typography>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Mobile Number
                </Typography>
                <Typography variant="body1">{user.mobile}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Email Address
                </Typography>
                <Typography variant="body1">{user.email || 'Not provided'}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Role
                </Typography>
                <Chip
                  label={user.role === 'admin' ? 'Admin' : 'User'}
                  color={user.role === 'admin' ? 'secondary' : 'primary'}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Status
                </Typography>
                <Chip
                  label={user.isActive ? 'Active' : 'Inactive'}
                  color={user.isActive ? 'success' : 'error'}
                  size="small"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Registered On
                </Typography>
                <Typography variant="body1">{formatDate(user.createdAt)}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" color="text.secondary">
                  Last Login
                </Typography>
                <Typography variant="body1">
                  {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                </Typography>
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Typography variant="h6" gutterBottom>
                  Wallet Balance
                </Typography>
                <Typography variant="h3" color="primary" gutterBottom>
                  ₹{user.walletBalance || 0}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<AddIcon />}
                  onClick={() => openWalletAdjustment('add')}
                >
                  Add Points
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<RemoveIcon />}
                  onClick={() => openWalletAdjustment('deduct')}
                  disabled={!user.walletBalance || user.walletBalance <= 0}
                >
                  Deduct Points
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
          <Button
            variant="outlined"
            color="primary"
            startIcon={<EditIcon />}
            component={Link}
            to={`/admin/users/${userId}/edit`}
          >
            Edit User
          </Button>
          <Button
            variant="outlined"
            color={user.isActive ? 'error' : 'success'}
            startIcon={user.isActive ? <BlockIcon /> : <CheckCircleIcon />}
            onClick={handleToggleActive}
          >
            {user.isActive ? 'Deactivate User' : 'Activate User'}
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => setOpenDeleteDialog(true)}
          >
            Delete User
          </Button>
        </Box>
      </Paper>

      <Paper elevation={3} sx={{ p: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="user details tabs">
            <Tab label="Overview" />
            <Tab label="Bids History" />
            <Tab label="Transaction History" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Total Bids
                </Typography>
                <Typography variant="h4">{user.totalBids || 0}</Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Total Won
                </Typography>
                <Typography variant="h4" color="success.main">
                  {user.totalWins || 0}
                </Typography>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper elevation={2} sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Win Rate
                </Typography>
                <Typography variant="h4">
                  {user.totalBids
                    ? Math.round((user.totalWins / user.totalBids) * 100)
                    : 0}%
                </Typography>
              </Paper>
            </Grid>
          </Grid>

          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Account Activity
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" color="text.secondary">
                  First Deposit
                </Typography>
                <Typography variant="body1">
                  {user.firstDeposit ? formatDate(user.firstDeposit) : 'No deposits yet'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" color="text.secondary">
                  Last Deposit
                </Typography>
                <Typography variant="body1">
                  {user.lastDeposit ? formatDate(user.lastDeposit) : 'No deposits yet'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" color="text.secondary">
                  Total Deposits
                </Typography>
                <Typography variant="body1">₹{user.totalDeposits || 0}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" color="text.secondary">
                  First Withdrawal
                </Typography>
                <Typography variant="body1">
                  {user.firstWithdrawal ? formatDate(user.firstWithdrawal) : 'No withdrawals yet'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" color="text.secondary">
                  Last Withdrawal
                </Typography>
                <Typography variant="body1">
                  {user.lastWithdrawal ? formatDate(user.lastWithdrawal) : 'No withdrawals yet'}
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" color="text.secondary">
                  Total Withdrawals
                </Typography>
                <Typography variant="body1">₹{user.totalWithdrawals || 0}</Typography>
              </Grid>
            </Grid>
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <TextField
              placeholder="Search bids..."
              variant="outlined"
              size="small"
              value={bidSearchTerm}
              onChange={(e) => setBidSearchTerm(e.target.value)}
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
              onClick={fetchUserBids}
              disabled={bidsLoading}
            >
              Refresh
            </Button>
          </Box>

          {bidsLoading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <CircularProgress />
            </Box>
          ) : bidsError ? (
            <Alert severity="error">{bidsError}</Alert>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Market</TableCell>
                      <TableCell>Game Type</TableCell>
                      <TableCell>Bid Number</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Potential Win</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredBids.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No bids found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredBids
                        .slice(
                          bidsPage * bidsRowsPerPage,
                          bidsPage * bidsRowsPerPage + bidsRowsPerPage
                        )
                        .map((bid) => (
                          <TableRow key={bid._id}>
                            <TableCell>{bid.marketName}</TableCell>
                            <TableCell>{bid.gameType}</TableCell>
                            <TableCell>{bid.bidNumber}</TableCell>
                            <TableCell>₹{bid.amount}</TableCell>
                            <TableCell>₹{bid.potentialWin}</TableCell>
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
                            <TableCell>{formatDate(bid.createdAt)}</TableCell>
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
                rowsPerPage={bidsRowsPerPage}
                page={bidsPage}
                onPageChange={handleBidsChangePage}
                onRowsPerPageChange={handleBidsChangeRowsPerPage}
              />
            </>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <TextField
              placeholder="Search transactions..."
              variant="outlined"
              size="small"
              value={transactionSearchTerm}
              onChange={(e) => setTransactionSearchTerm(e.target.value)}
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
              onClick={fetchUserTransactions}
              disabled={transactionsLoading}
            >
              Refresh
            </Button>
          </Box>

          {transactionsLoading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '200px',
              }}
            >
              <CircularProgress />
            </Box>
          ) : transactionsError ? (
            <Alert severity="error">{transactionsError}</Alert>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Transaction ID</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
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
                        .slice(
                          transactionsPage * transactionsRowsPerPage,
                          transactionsPage * transactionsRowsPerPage + transactionsRowsPerPage
                        )
                        .map((transaction) => (
                          <TableRow key={transaction._id}>
                            <TableCell>{transaction._id}</TableCell>
                            <TableCell>
                              <Chip
                                label={transaction.type}
                                color={
                                  transaction.type === 'deposit' || transaction.type === 'winning'
                                    ? 'success'
                                    : transaction.type === 'withdrawal' || transaction.type === 'bid'
                                    ? 'error'
                                    : 'default'
                                }
                                size="small"
                              />
                            </TableCell>
                            <TableCell>
                              {transaction.type === 'deposit' || transaction.type === 'winning'
                                ? `+₹${transaction.amount}`
                                : `-₹${transaction.amount}`}
                            </TableCell>
                            <TableCell>{transaction.description || '-'}</TableCell>
                            <TableCell>
                              <Chip
                                label={transaction.status}
                                color={
                                  transaction.status === 'completed'
                                    ? 'success'
                                    : transaction.status === 'pending'
                                    ? 'warning'
                                    : transaction.status === 'rejected'
                                    ? 'error'
                                    : 'default'
                                }
                                size="small"
                              />
                            </TableCell>
                            <TableCell>{formatDate(transaction.createdAt)}</TableCell>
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
                rowsPerPage={transactionsRowsPerPage}
                page={transactionsPage}
                onPageChange={handleTransactionsChangePage}
                onRowsPerPageChange={handleTransactionsChangeRowsPerPage}
              />
            </>
          )}
        </TabPanel>
      </Paper>

      {/* Wallet Adjustment Dialog */}
      <Dialog open={openWalletDialog} onClose={() => setOpenWalletDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {walletAdjustmentType === 'add' ? 'Add Points to Wallet' : 'Deduct Points from Wallet'}
        </DialogTitle>
        <form onSubmit={walletAdjustmentFormik.handleSubmit}>
          <DialogContent>
            <DialogContentText sx={{ mb: 3 }}>
              {walletAdjustmentType === 'add'
                ? 'Enter the amount to add to the user\'s wallet balance.'
                : 'Enter the amount to deduct from the user\'s wallet balance.'}
            </DialogContentText>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <TextField
                fullWidth
                id="amount"
                name="amount"
                label="Amount (₹)"
                type="number"
                value={walletAdjustmentFormik.values.amount}
                onChange={walletAdjustmentFormik.handleChange}
                error={walletAdjustmentFormik.touched.amount && Boolean(walletAdjustmentFormik.errors.amount)}
                helperText={walletAdjustmentFormik.touched.amount && walletAdjustmentFormik.errors.amount}
                InputProps={{
                  startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                }}
              />

              <TextField
                fullWidth
                id="description"
                name="description"
                label="Description"
                value={walletAdjustmentFormik.values.description}
                onChange={walletAdjustmentFormik.handleChange}
                error={walletAdjustmentFormik.touched.description && Boolean(walletAdjustmentFormik.errors.description)}
                helperText={walletAdjustmentFormik.touched.description && walletAdjustmentFormik.errors.description}
                placeholder={walletAdjustmentType === 'add' ? 'e.g., Bonus points' : 'e.g., Penalty for violation'}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpenWalletDialog(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              color={walletAdjustmentType === 'add' ? 'success' : 'error'}
              disabled={walletAdjustmentFormik.isSubmitting}
            >
              {walletAdjustmentFormik.isSubmitting ? (
                <CircularProgress size={24} />
              ) : walletAdjustmentType === 'add' ? (
                'Add Points'
              ) : (
                'Deduct Points'
              )}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete User Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the user "{user.name}"? This action cannot be undone and
            will permanently remove all user data including bids, transactions, and wallet information.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteUser} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserDetail;