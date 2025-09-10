import React, { useState } from 'react';
import { TextField, Button, Box, Typography, Container, Link } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { requestPasswordReset } from '../Services/Customer'; // API call function for password reset
import { Link as RouterLink, useNavigate } from 'react-router-dom'; // Import RouterLink for navigation
import  Images  from './../images/image';

const ForgotPassword = () => {
  const [gstNo, setGstNo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate(); 

  const handleResetRequest = async (event) => {
    event.preventDefault();

    if (!gstNo) {
      toast.error('GST number is required!');
      return;
    }

    setIsLoading(true);

    try {
      const response = await requestPasswordReset(gstNo);
      if (response.status) {
        toast.success(response.message);
        navigate(`/reset-password/${response.resetToken}`);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Container component="main" maxWidth="xs">
      <ToastContainer />
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      > 
        <Images />
        <Typography component="h1" variant="h5">
          Forgot Password
        </Typography>
        <Box component="form" onSubmit={handleResetRequest} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="gstNo"
            label="GST Number"
            name="gstNo"
            autoFocus
            value={gstNo}
            onChange={(e) => setGstNo(e.target.value.trim())}
            sx={{
              borderRadius: '20px', // Adding border radius
              fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Poppins, sans-serif', // Apply font to input field
                borderRadius: '20px', // Apply border radius to the input field
              },
              '& .MuiInputLabel-root': {
                fontFamily: 'Poppins, sans-serif', // Apply font to label
              }
            }}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            {isLoading ? 'Sending...' : 'Request Password Reset'}
          </Button>
          <Link component={RouterLink} to="/login" variant="body2" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
            Back to Login
          </Link>
        </Box>
      </Box>
      <Copyright sx={{ mt: 8, mb: 4 }} />
    </Container>
  );
};
function Copyright(props) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
      {'Copyright © '}
      <Link color="inherit" href="https://xetabots.com/">
        XetaBots.com
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}



export default ForgotPassword;
