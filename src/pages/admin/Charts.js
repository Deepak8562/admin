import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Divider,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Card,
  CardContent,
  Button,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  DoughnutController,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import api from '../../services/api';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  DoughnutController
);

// Tab panel component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`chart-tabpanel-${index}`}
      aria-labelledby={`chart-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const Charts = () => {
  const [markets, setMarkets] = useState([]);
  const [selectedMarket, setSelectedMarket] = useState('all'); // 'all' or market ID
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [timeRange, setTimeRange] = useState('month'); // 'week', 'month', 'year'

  useEffect(() => {
    fetchMarkets();
    fetchChartData();
  }, []);

  useEffect(() => {
    fetchChartData();
  }, [selectedMarket, timeRange]);

  const fetchMarkets = async () => {
    try {
      const response = await api.get('/api/markets');
      setMarkets(response.data.data);
    } catch (err) {
      console.error('Error fetching markets:', err);
      setError('Failed to load markets');
    }
  };

  const fetchChartData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/api/admin/stats/charts', {
        params: { marketId: selectedMarket === 'all' ? null : selectedMarket, timeRange },
      });
      setChartData(response.data.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching chart data:', err);
      setError('Failed to load chart data');
      setLoading(false);
    }
  };

  const handleMarketChange = (event) => {
    setSelectedMarket(event.target.value);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleTimeRangeChange = (event) => {
    setTimeRange(event.target.value);
  };

  // Generate random colors for charts
  const generateColors = (count) => {
    const colors = [];
    for (let i = 0; i < count; i++) {
      const r = Math.floor(Math.random() * 200);
      const g = Math.floor(Math.random() * 200);
      const b = Math.floor(Math.random() * 200);
      colors.push(`rgba(${r}, ${g}, ${b}, 0.7)`);
    }
    return colors;
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Prepare data for revenue chart
  const prepareRevenueData = () => {
    if (!chartData || !chartData.revenue) return null;

    const labels = chartData.revenue.labels || [];
    const revenueData = chartData.revenue.data || [];
    const payoutData = chartData.payouts?.data || [];

    return {
      labels,
      datasets: [
        {
          label: 'Revenue',
          data: revenueData,
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
        },
        {
          label: 'Payouts',
          data: payoutData,
          backgroundColor: 'rgba(255, 99, 132, 0.6)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1,
        },
      ],
    };
  };

  // Prepare data for user growth chart
  const prepareUserGrowthData = () => {
    if (!chartData || !chartData.userGrowth) return null;

    const labels = chartData.userGrowth.labels || [];
    const data = chartData.userGrowth.data || [];

    return {
      labels,
      datasets: [
        {
          label: 'New Users',
          data,
          borderColor: 'rgba(54, 162, 235, 1)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          tension: 0.1,
        },
      ],
    };
  };

  // Prepare data for market performance chart
  const prepareMarketPerformanceData = () => {
    if (!chartData || !chartData.marketPerformance) return null;

    const markets = chartData.marketPerformance.markets || [];
    const revenue = chartData.marketPerformance.revenue || [];
    const bids = chartData.marketPerformance.bids || [];

    const backgroundColors = generateColors(markets.length);

    return {
      labels: markets,
      datasets: [
        {
          label: 'Revenue',
          data: revenue,
          backgroundColor: backgroundColors,
          borderColor: backgroundColors.map((color) => color.replace('0.7', '1')),
          borderWidth: 1,
        },
      ],
    };
  };

  // Prepare data for bid distribution chart
  const prepareBidDistributionData = () => {
    if (!chartData || !chartData.bidDistribution) return null;

    return {
      labels: ['Pending', 'Won', 'Lost'],
      datasets: [
        {
          data: [
            chartData.bidDistribution.pending || 0,
            chartData.bidDistribution.won || 0,
            chartData.bidDistribution.lost || 0,
          ],
          backgroundColor: [
            'rgba(255, 206, 86, 0.7)',
            'rgba(75, 192, 192, 0.7)',
            'rgba(255, 99, 132, 0.7)',
          ],
          borderColor: [
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(255, 99, 132, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  // Chart options
  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Revenue Analysis',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'User Growth',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Bid Distribution',
      },
    },
  };

  // Prepare mock data if API doesn't return proper data
  const prepareMockData = () => {
    // Mock revenue data
    const mockRevenueData = {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [
        {
          label: 'Revenue',
          data: [12000, 19000, 15000, 21000],
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
        },
        {
          label: 'Payouts',
          data: [8000, 12000, 10000, 15000],
          backgroundColor: 'rgba(255, 99, 132, 0.6)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 1,
        },
      ],
    };

    // Mock user growth data
    const mockUserGrowthData = {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      datasets: [
        {
          label: 'New Users',
          data: [50, 65, 75, 90],
          borderColor: 'rgba(54, 162, 235, 1)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          tension: 0.1,
        },
      ],
    };

    // Mock market performance data
    const mockMarketPerformanceData = {
      labels: ['Market 1', 'Market 2', 'Market 3', 'Market 4', 'Market 5'],
      datasets: [
        {
          label: 'Revenue',
          data: [25000, 18000, 30000, 22000, 15000],
          backgroundColor: generateColors(5),
          borderWidth: 1,
        },
      ],
    };

    // Mock bid distribution data
    const mockBidDistributionData = {
      labels: ['Pending', 'Won', 'Lost'],
      datasets: [
        {
          data: [30, 45, 25],
          backgroundColor: [
            'rgba(255, 206, 86, 0.7)',
            'rgba(75, 192, 192, 0.7)',
            'rgba(255, 99, 132, 0.7)',
          ],
          borderColor: [
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)',
            'rgba(255, 99, 132, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };

    return {
      revenueData: mockRevenueData,
      userGrowthData: mockUserGrowthData,
      marketPerformanceData: mockMarketPerformanceData,
      bidDistributionData: mockBidDistributionData,
    };
  };

  // Get chart data or mock data if not available
  const getChartData = () => {
    if (chartData) {
      return {
        revenueData: prepareRevenueData(),
        userGrowthData: prepareUserGrowthData(),
        marketPerformanceData: prepareMarketPerformanceData(),
        bidDistributionData: prepareBidDistributionData(),
      };
    }
    return prepareMockData();
  };

  const { revenueData, userGrowthData, marketPerformanceData, bidDistributionData } = getChartData();

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Analytics & Reports
      </Typography>

      <Paper elevation={3} sx={{ p: 3, mb: 4 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel id="market-select-label">Market</InputLabel>
              <Select
                labelId="market-select-label"
                id="market-select"
                value={selectedMarket}
                onChange={handleMarketChange}
                label="Market"
              >
                <MenuItem value="all">All Markets</MenuItem>
                {markets.map((market) => (
                  <MenuItem key={market._id} value={market._id}>
                    {market.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel id="time-range-label">Time Range</InputLabel>
              <Select
                labelId="time-range-label"
                id="time-range-select"
                value={timeRange}
                onChange={handleTimeRangeChange}
                label="Time Range"
              >
                <MenuItem value="week">Last Week</MenuItem>
                <MenuItem value="month">Last Month</MenuItem>
                <MenuItem value="quarter">Last Quarter</MenuItem>
                <MenuItem value="year">Last Year</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={4}>
            <Button
              variant="contained"
              color="primary"
              onClick={fetchChartData}
              fullWidth
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Refresh Data'}
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {error ? (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      ) : (
        <Box sx={{ width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              aria-label="chart tabs"
              variant="scrollable"
              scrollButtons="auto"
            >
              <Tab label="Revenue Analysis" />
              <Tab label="User Growth" />
              <Tab label="Market Performance" />
              <Tab label="Bid Distribution" />
            </Tabs>
          </Box>

          {/* Revenue Analysis Tab */}
          <TabPanel value={tabValue} index={0}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Revenue & Payout Analysis
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  This chart shows the revenue and payout trends over time.
                </Typography>
                <Box sx={{ height: 400 }}>
                  {revenueData ? (
                    <Bar data={revenueData} options={barOptions} />
                  ) : (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '100%',
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </TabPanel>

          {/* User Growth Tab */}
          <TabPanel value={tabValue} index={1}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  User Growth Analysis
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  This chart shows the trend of new user registrations over time.
                </Typography>
                <Box sx={{ height: 400 }}>
                  {userGrowthData ? (
                    <Line data={userGrowthData} options={lineOptions} />
                  ) : (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '100%',
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </TabPanel>

          {/* Market Performance Tab */}
          <TabPanel value={tabValue} index={2}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Market Performance Analysis
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  This chart shows the revenue generated by each market.
                </Typography>
                <Box sx={{ height: 400 }}>
                  {marketPerformanceData ? (
                    <Bar data={marketPerformanceData} options={{
                      ...barOptions,
                      plugins: {
                        ...barOptions.plugins,
                        title: {
                          ...barOptions.plugins.title,
                          text: 'Market Performance',
                        },
                      },
                    }} />
                  ) : (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '100%',
                      }}
                    >
                      <CircularProgress />
                    </Box>
                  )}
                </Box>
              </CardContent>
            </Card>
          </TabPanel>

          {/* Bid Distribution Tab */}
          <TabPanel value={tabValue} index={3}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Bid Status Distribution
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  This chart shows the distribution of bids by their status.
                </Typography>
                <Box
                  sx={{
                    height: 400,
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  {bidDistributionData ? (
                    <Box sx={{ width: '50%', maxWidth: '400px' }}>
                      <Doughnut data={bidDistributionData} options={doughnutOptions} />
                    </Box>
                  ) : (
                    <CircularProgress />
                  )}
                </Box>
              </CardContent>
            </Card>
          </TabPanel>
        </Box>
      )}
    </Box>
  );
};

export default Charts;