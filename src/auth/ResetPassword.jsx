
import React, { useState } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { TextField, Button, Box, Typography, Container, Link } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import { InputAdornment, IconButton } from '@mui/material';
import 'react-toastify/dist/ReactToastify.css';
import { resetUserPassword } from '../Services/Customer'; // API call function for resetting password

import { Visibility, VisibilityOff } from '@mui/icons-material';
import Images from '../images/image';




const ResetPassword = () => {
  // Extract the reset token from the URL
  const { token } = useParams();
  const navigate = useNavigate();
  
  // State for new password fields and loading status
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async (event) => {
    event.preventDefault();

    
    if (!password || !confirmPassword) {
      toast.error('Both password fields are required!');
      return;
    }
    
    if (password !== confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }

    setIsLoading(true);

    try {
      // Call the API with the reset token and new password
      const response = await resetUserPassword({ token, password });
      if (response.status) {
        toast.success(response.message);
        // Redirect to login after a short delay
        setTimeout(() => {
          navigate('/login');
        }, 2000);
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
     <img
        src="/images/XBILL2.png"  // Path to the logo in public/images
        alt="XB-Billing Logo"
        style={{ width: '350px', height: 'auto' }}  // Customize the size of the logo
      />
        <Typography component="h1" variant="h5">
          Reset Password
        </Typography>
        <Box component="form" onSubmit={handleResetPassword} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{
              borderRadius: '20px',
              fontFamily: 'Poppins, sans-serif',
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '20px',
              },
              '& .MuiInputLabel-root': {
                fontFamily: 'Poppins, sans-serif',
              }
            }}
            InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                )
              }}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            label="Confirm New Password"
            type={showPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            sx={{
              borderRadius: '20px',
              fontFamily: 'Poppins, sans-serif',
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '20px',
              },
              '& .MuiInputLabel-root': {
                fontFamily: 'Poppins, sans-serif',
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              )
            }}
          />
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
          >
            {isLoading ? 'Resetting...' : 'Reset Password'}
          </Button>
          <Link
            component={RouterLink}
            to="/login"
            variant="body2"
            sx={{ display: 'block', textAlign: 'center', mt: 2 }}
          >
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

export default ResetPassword;
