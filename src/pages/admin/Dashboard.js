import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Divider,
  CircularProgress,
  Alert,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  People as PeopleIcon,
  Casino as CasinoIcon,
  MonetizationOn as MonetizationOnIcon,
  Gavel as GavelIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  AccountBalance as AccountBalanceIcon,
  Person as PersonIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import api from '../../services/api';

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, ChartTooltip, Legend);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [pendingTransactions, setPendingTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      // Fetch dashboard statistics
      const statsResponse = await api.get('/api/admin/dashboard/stats');
      setStats(statsResponse.data.data);

      // Fetch recent users
      const usersResponse = await api.get('/api/admin/users', {
        params: { limit: 5, sort: '-createdAt' },
      });
      setRecentUsers(usersResponse.data.data);

      // Fetch pending transactions
      const transactionsResponse = await api.get('/api/transactions/pending', {
        params: { limit: 5 },
      });
      setPendingTransactions(transactionsResponse.data.data);

      setLoading(false);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
      setLoading(false);
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  // Prepare chart data
  const prepareChartData = () => {
    if (!stats) return null;

    return {
      labels: ['Today', 'Yesterday', 'This Week', 'This Month'],
      datasets: [
        {
          label: 'Revenue',
          data: [
            stats.todayRevenue || 0,
            stats.yesterdayRevenue || 0,
            stats.weekRevenue || 0,
            stats.monthRevenue || 0,
          ],
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
        },
        {
          label: 'Payouts',
          data: [
            stats.todayPayouts || 0,
            stats.yesterdayPayouts || 0,
            stats.weekPayouts || 0,
            stats.monthPayouts || 0,
          ],
          backgroundColor: 'rgba(255, 99, 132, 0.6)',
        },
      ],
    };
  };

  // Chart options
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Revenue vs Payouts',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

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
        <Typography variant="h4">Admin Dashboard</Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchDashboardData}
          disabled={loading}
        >
          Refresh
        </Button>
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
          {/* Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {/* Total Users */}
            <Grid item xs={12} sm={6} md={3}>
              <Card elevation={3}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                      <PeopleIcon />
                    </Avatar>
                    <Typography variant="h6">Total Users</Typography>
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {stats?.totalUsers || 0}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      mt: 1,
                      color: 'success.main',
                    }}
                  >
                    <TrendingUpIcon fontSize="small" sx={{ mr: 0.5 }} />
                    <Typography variant="body2">
                      {stats?.newUsersToday || 0} new today
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Active Markets */}
            <Grid item xs={12} sm={6} md={3}>
              <Card elevation={3}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                      <CasinoIcon />
                    </Avatar>
                    <Typography variant="h6">Active Markets</Typography>
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {stats?.activeMarkets || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Out of {stats?.totalMarkets || 0} total markets
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Total Revenue */}
            <Grid item xs={12} sm={6} md={3}>
              <Card elevation={3}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                      <MonetizationOnIcon />
                    </Avatar>
                    <Typography variant="h6">Total Revenue</Typography>
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {formatCurrency(stats?.totalRevenue || 0)}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      mt: 1,
                      color: stats?.todayRevenue > stats?.yesterdayRevenue ? 'success.main' : 'error.main',
                    }}
                  >
                    {stats?.todayRevenue > stats?.yesterdayRevenue ? (
                      <TrendingUpIcon fontSize="small" sx={{ mr: 0.5 }} />
                    ) : (
                      <TrendingDownIcon fontSize="small" sx={{ mr: 0.5 }} />
                    )}
                    <Typography variant="body2">
                      {formatCurrency(stats?.todayRevenue || 0)} today
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Pending Bids */}
            <Grid item xs={12} sm={6} md={3}>
              <Card elevation={3}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                      <GavelIcon />
                    </Avatar>
                    <Typography variant="h6">Pending Transactions</Typography>
                  </Box>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                    {stats?.pendingTransactions || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {formatCurrency(stats?.pendingTransactionsAmount || 0)} total amount
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Revenue Chart */}
          <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Revenue & Payouts Overview
            </Typography>
            <Divider sx={{ mb: 3 }} />
            <Box sx={{ height: 300 }}>
              <Bar data={prepareChartData()} options={chartOptions} />
            </Box>
          </Paper>

          {/* Recent Users and Pending Transactions */}
          <Grid container spacing={3}>
            {/* Recent Users */}
            <Grid item xs={12} md={6}>
              <Paper elevation={3} sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6">Recent Users</Typography>
                  <Button
                    component={Link}
                    to="/admin/users"
                    size="small"
                    endIcon={<VisibilityIcon />}
                  >
                    View All
                  </Button>
                </Box>
                <Divider sx={{ mb: 2 }} />

                {recentUsers.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No recent users found.
                  </Typography>
                ) : (
                  <List>
                    {recentUsers.map((user) => (
                      <ListItem
                        key={user._id}
                        secondaryAction={
                          <Tooltip title="View User">
                            <IconButton
                              edge="end"
                              component={Link}
                              to={`/admin/users/${user._id}`}
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </Tooltip>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar>
                            <PersonIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={user.name}
                          secondary={
                            <>
                              {user.mobile} • Joined {formatDate(user.createdAt)}
                            </>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Paper>
            </Grid>

            {/* Pending Transactions */}
            <Grid item xs={12} md={6}>
              <Paper elevation={3} sx={{ p: 3 }}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 2,
                  }}
                >
                  <Typography variant="h6">Pending Transactions</Typography>
                  <Button
                    component={Link}
                    to="/admin/transactions"
                    size="small"
                    endIcon={<VisibilityIcon />}
                  >
                    View All
                  </Button>
                </Box>
                <Divider sx={{ mb: 2 }} />

                {pendingTransactions.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                    No pending transactions found.
                  </Typography>
                ) : (
                  <List>
                    {pendingTransactions.map((transaction) => (
                      <ListItem
                        key={transaction._id}
                        secondaryAction={
                          <Tooltip title="View Transaction">
                            <IconButton
                              edge="end"
                              component={Link}
                              to={`/admin/transactions/${transaction._id}`}
                            >
                              <VisibilityIcon />
                            </IconButton>
                          </Tooltip>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar>
                            <AccountBalanceIcon />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <>
                              {transaction.type.toUpperCase()} - {formatCurrency(transaction.amount)}
                            </>
                          }
                          secondary={
                            <>
                              {transaction.user?.name || 'Unknown User'} •{' '}
                              {formatDate(transaction.createdAt)}
                            </>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default Dashboard;