import React, { useState } from 'react';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import { Ribbon } from 'react-ribbons'; // Import the Ribbon component
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS

import { useNavigate } from 'react-router-dom';
import { loginCustomer, requestPasswordReset } from '../Services/Customer';
import { CircularProgress, Paper } from '@mui/material';
import { showErrorToast, showSuccessToast } from '../helper/toast';
import { useDispatch } from 'react-redux';
import { setUser } from '../Redux/authSlice';

// Import Material UI icons
import { Visibility, VisibilityOff } from '@mui/icons-material';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

const defaultTheme = createTheme();

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false); // Toggle state
  const [gstNo, setGstNo] = useState(''); // For forgot password
  const [confirmPassword, setConfirmPassword] = useState(''); // For reset password
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState(''); // State to store error message

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email || !password) {
      showErrorToast('Email and Password are required!');
      setErrorMessage('Email and Password are required!');
      return;
    }

    setIsLoading(true); // Start loading

    try {
      const response = await loginCustomer(email, password);
      console.log("respson from login", response);
      showSuccessToast(response.message); // Show success message
      dispatch(setUser({ user: response.user, token: response.token }));
      showSuccessToast(response.message || 'Login successful!');

      const userRole = response.user?.role;
      if (userRole === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (userRole === 'CUSTOMER') {
        navigate('/customer/dashboard/home');
      } else {
        throw new Error('Unknown user role!');
      }
    } catch (error) {
      console.log(error);
      showErrorToast(error.message); // Show error message
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false); // Stop loading
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword); // Toggle password visibility
  };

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
    <>
      <ToastContainer />
      <Container component="main" sx={{ maxWidth: '90%', maxHeight: '90vh', height: '100vh', overflow: 'hidden' }}>
        <Grid container sx={{ height: '90vh' }}>
          {/* Left Side - Login Form */}
          <Grid item xs={12} md={6} sx={{backgroundColor:"#d4fcfc", display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 2, position: 'relative' }}>
 
          <Box 
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '120px',
      height: '40px',
      backgroundColor: 'primary.main', // Ribbon color (use theme or custom color)
      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)', // Create the ribbon shape
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 3,
      boxShadow: '6px 6px 15px rgba(0, 0, 0, 0.6)', // Darker & stronger shadow
    }}>
    <Typography variant="body2" sx={{ color: 'white', fontWeight: 'bold' }}>
    XB-Billing
    </Typography>
  </Box>
  <Box sx={{ width: '90%', maxWidth: 380 }}>
    
    {/* Join Us Link at the top right corner */}
    <Link href="/register" variant="body2" sx={{
      position: 'absolute', top: 10, right: 20, fontSize: '20px', fontWeight: 'bold', color: '#1976d2'
    }}>
      Join Us
    </Link>

    {/* XB-Billing Logo and Text at the top left corner */}
    

    {/* Logo */}
    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
      <img
        src="/images/XBILL2.png"  // Path to the logo in public/images
        alt="XB-Billing Logo"
        style={{ width: '350px', height: 'auto' }}  // Customize the size of the logo
      />
    </Box>

    {isForgotPassword ? (
      <>
        <Typography component="h1" variant="h5" align="center" sx={{ mb: 3 }}>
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
              borderRadius: '10px',
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '10px',
              },
              '& .MuiInputLabel-root': {
                fontFamily: 'Poppins, sans-serif',
              },
            }}
          />
          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>
            {isLoading ? <CircularProgress size={24} /> : 'Request Password Reset'}
          </Button>
          <Typography align="center">
            <Link sx={{ display: 'block', textAlign: 'center', mt: 2 }} href="#" onClick={() => setIsForgotPassword(false)}>
              Back to Sign In
            </Link>
          </Typography>
        </Box>
      </>
    ) : (
      <>
        <Typography component="h1" variant="h5" align="center" sx={{ mb: 3 }}>
          Sign in
        </Typography>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value.trim().toLowerCase())}
            sx={{
              borderRadius: '10px',
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '10px',
              },
              '& .MuiInputLabel-root': {
                fontFamily: 'Poppins, sans-serif',
              },
            }}
          />
          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{
              borderRadius: '10px',
              '& .MuiOutlinedInput-root': {
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '10px',
              },
              '& .MuiInputLabel-root': {
                fontFamily: 'Poppins, sans-serif',
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton aria-label="toggle password visibility" onClick={handleClickShowPassword} edge="end">
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          {errorMessage && (
            <Typography color="error" variant="body2" sx={{ mt: 1, textAlign: 'center' }}>
              {errorMessage}
            </Typography>
          )}

          <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }}>
            {isLoading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
          </Button>
          <Grid container>
            <Grid item xs>
              <Link href="#" onClick={() => setIsForgotPassword(true)}>
                Forgot password?
              </Link>
            </Grid>
          </Grid>
        </Box>
      </>
    )}
  </Box>
</Grid>



          {/* Right Side - Background Image */}
          <Grid item xs={12} md={6} sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <Box
              component="img"
              src="/images/loginpageimage.jpg"
              alt="Login Image"
              sx={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                position: 'absolute',
                top: 0,
                left: 0,
                zIndex: -1,
              }}
            />
            <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.3)' }} />
          </Grid>
        </Grid>
      </Container>
    </>
  );
}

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
