import * as React from 'react';
import { useState, useEffect } from 'react'; // Import useEffect for fetching data
import { Paper, Grid, Typography, Box } from '@mui/material';
import { Assignment, Receipt, AttachMoney } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import { BarChart } from '@mui/x-charts/BarChart';
import { axisClasses } from '@mui/x-charts/ChartsAxis';
import { PieChart } from '@mui/x-charts/PieChart';
import { getAllProductOnCustomerId } from '../Services/Product.service';
import { useSelector } from 'react-redux';
import { getAllOrdersOfCustomer } from '../Services/Order.Service';
import { getDraftOrderOfCustomer } from './../Services/draftOrder.service';
import ChartsSection from './ChartSections/ChartsSections';



const Home = () => {
  const navigate = useNavigate();

  // State for holding data
  const [parts, setParts] = useState(0); // Initialize with 0
  const [invoices, setInvoices] = useState(0); // Example static value
  const [totalAmount, setTotalAmount] = useState(0); // Example static value
  const [orderLength, setOrderLength] = useState(0);
  const [draftOrderLength, setDraftOrderLength] = useState(0);


  const user = useSelector((state) => state.auth.user); // Get user details from Redux store

  const customerId = user.id; // Replace with the actual customer ID

  useEffect(() => {
    // Fetch the parts count on component load
    const fetchParts = async () => {
      try {
        const products = await getAllProductOnCustomerId(customerId);
        setParts(products.length); // Update the parts count
      } catch (error) {
        console.error("Failed to fetch parts:", error.message);
      }
    };

    fetchParts();
  }, [customerId]); // Runs whenever customerId changes
  

  useEffect(() => {
    const fetchOrders = async () => {
      const result = await getAllOrdersOfCustomer(customerId);
      if (result.success) {
        setOrderLength(result.orders.length);

        // Calculate the total amount including GST
        const total = result.orders.reduce((acc, order) => acc + order.totalAmountWithGST, 0);
        setTotalAmount(total); // Update the total amount state

        console.log("Order length:", result.orders.length);
        console.log("Total amount:", total);
      } else {
        console.error(result.message || "Failed to fetch orders");
      }
    };

    fetchOrders();
  }, [customerId]);




  useEffect(() => {
    const fetchDraftOrders = async () => {
      try {
        const result = await getDraftOrderOfCustomer(customerId);
        console.log("draft order from home page:", result);
        if (Array.isArray(result)) {
          setDraftOrderLength(result.length);
          console.log("draft order length:", draftOrderLength)
        } else {
          console.error(result.message || "Failed to fetch draft orders");
        }
      } catch (error) {
        console.error("Error fetching draft orders:", error.message);
      }
    };

    fetchDraftOrders();
  }, [customerId]);


  const navigateToPart = () => navigate('/customer/dashboard/parts');
  const navigateToInvoice = () => navigate('/customer/dashboard/billing');
  const navigateToDraftOrder = () => navigate('/customer/dashboard/draft-order')


  return (
    <>
      <Paper
        elevation={3}
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '75vh', // Full viewport height
          padding: 2,
          fontFamily: 'Poppins, sans-serif',
          // backgroundColor: '#b3f7bb',
        }}
      >
        {/* Total Amount Box positioned at Top Right */}
        <Box
          sx={{
            position: 'absolute',
            top: 15,
            right: 20,
            display: 'flex',
            alignItems: 'center',
            fontWeight: 'bold',
            fontFamily: 'Poppins, sans-serif',
            color: 'black',
            fontSize: '1.5rem', // Increase font size here
          }}
        >
          <Typography variant="body1" component="span" sx={{ fontWeight: 'bold', marginRight: 0.5, fontSize: '1.4rem' }}>
            Total Earned =
          </Typography>
          <CurrencyRupeeIcon sx={{ fontSize: '1.2rem' }} /> {/* Increase the icon size */}
          <Typography variant="body1" component="span" sx={{ fontWeight: 'bold', fontSize: '1.2rem' }}>
            {totalAmount.toFixed(2)}
          </Typography>
        </Box>


        <Grid container spacing={2} sx={{ height: '50%', width: '100%' }}>
          <Grid item xs={12} sx={{ display: 'flex', alignItems: 'flex-start' }}>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 'bold',
                marginTop: 1,
                fontFamily: 'Poppins, sans-serif',
              }}
            >
              Overview
            </Typography>
          </Grid>

          <Grid container spacing={4} sx={{ marginTop: 1, marginLeft: '0.5%' }}>
            {/* Part Section */}
            <Grid item xs={12} sm={6} md={4}>
              <Paper
                elevation={5}
                sx={{
                  padding: 3,
                  height: '250px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  border: '2px solid',
                  borderColor: 'primary.main',
                  borderRadius: 3,
                  cursor: 'pointer',
                  boxShadow: 6,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                    boxShadow: 12,
                  },
                }}
                onClick={navigateToPart}
              >
                {/* Image */}
                <img
                  src="/images/products.gif"
                  alt="Product"
                  style={{
                    width: '60px',
                    height: '60px',
                    objectFit: 'contain',
                    marginBottom: '16px',
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    fontWeight: 600,
                    fontSize: '1.2rem',
                    color: 'primary.main',
                    marginBottom: 1,
                  }}
                  variant="h6"
                  gutterBottom
                >
                  Part
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    color: 'text.secondary',
                    fontSize: '1rem',
                    textAlign: 'center',
                  }}
                  variant="body1"
                >
                  Total parts available: {parts}
                </Typography>
              </Paper>
            </Grid>

            {/* Invoice Section */}
            <Grid item xs={12} sm={6} md={4}>
              <Paper
                elevation={5}
                sx={{
                  padding: 3,
                  height: '250px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  border: '2px solid',
                  borderColor: 'secondary.main',
                  borderRadius: 3,
                  cursor: 'pointer',
                  boxShadow: 6,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                    boxShadow: 12,
                  },
                }}
                onClick={navigateToInvoice}
              >
                {/* Image */}
                <img
                  src="/images/invoice.gif"
                  alt="Invoice"
                  style={{
                    width: '60px',
                    height: '60px',
                    objectFit: 'contain',
                    marginBottom: '16px',
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    fontWeight: 600,
                    fontSize: '1.2rem',
                    color: 'secondary.main',
                    marginBottom: 1,
                  }}
                  variant="h6"
                  gutterBottom
                >
                  Invoice
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    color: 'text.secondary',
                    fontSize: '1rem',
                    textAlign: 'center',
                  }}
                  variant="body1"
                >
                  Total invoices: {orderLength}
                </Typography>
              </Paper>
            </Grid>

            {/* Total Amount Section */}
            <Grid item xs={12} sm={6} md={4}>
              <Paper
                elevation={5}
                sx={{
                  padding: 3,
                  height: '250px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  border: '2px solid',
                  borderColor: 'error.main',
                  borderRadius: 3,
                  cursor: 'pointer',
                  boxShadow: 6,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                    boxShadow: 12,
                  },
                }}
                onClick={navigateToDraftOrder}
              >
                {/* Image */}
                <img
                  src="/images/clipboard-list_16678025.gif"
                  alt="Rupee"
                  style={{
                    width: '60px',
                    height: '60px',
                    objectFit: 'contain',
                    marginBottom: '16px',
                  }}
                />
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    fontWeight: 600,
                    fontSize: '1.2rem',
                    color: 'error.main',
                    marginBottom: 1,
                  }}
                  variant="h6"
                  gutterBottom
                >
                  Draft Order
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'Poppins, sans-serif',
                    color: 'text.secondary',
                    fontSize: '1rem',
                    textAlign: 'center',
                  }}
                  variant="body1"
                >
                  Total Draft Orders: {draftOrderLength}
                </Typography>
              </Paper>
            </Grid>
          </Grid>


          {/* Charts Section */}
          <ChartsSection  />


        </Grid>


      </Paper>

      <Box
        sx={{
          marginTop: 'auto', 
          textAlign: 'center',
          padding: 1,
          backgroundColor: 'white',
          boxShadow: '0 -2px 4px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Copyright @ xetabots.com 2024
        </Typography>
      </Box>

    </>
  );
};

export default Home;
