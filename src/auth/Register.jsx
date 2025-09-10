import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import TextField from '@mui/material/TextField';
import Link from '@mui/material/Link';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css'; // Import the CSS
import { Images } from './../images/image';
import { FormControl, InputAdornment, InputLabel, MenuItem, Select } from '@mui/material';
import Swal from 'sweetalert2';
import { registerCustomers } from '../Services/Customer';
import { showErrorToast, showSuccessToast } from '../helper/toast';
import CircularProgress from '@mui/material/CircularProgress'; // Import CircularProgress
import PersonIcon from '@mui/icons-material/Person';
import TocIcon from '@mui/icons-material/Toc';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import DomainDisabledRoundedIcon from '@mui/icons-material/DomainDisabledRounded';
import LocalPhoneRoundedIcon from '@mui/icons-material/LocalPhoneRounded';
import GavelRoundedIcon from '@mui/icons-material/GavelRounded';
import PersonPinCircleRoundedIcon from '@mui/icons-material/PersonPinCircleRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import IconButton from '@mui/material/IconButton';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import { FormControlLabel, Radio, RadioGroup } from '@mui/material';


const defaultTheme = createTheme();

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organisationName, setOrganisationName] = useState('');
  const [mobile, setMobile] = useState('');
  const [gstNo, setGstNo] = useState('');
  const [pincode, setPincode] = useState('');  // New Pincode state
  const [address, setAddress] = useState('');
  const [logo, setLogo] = useState(null);
  const [subscriptionValue, setSubscriptionValue] = useState('');
  const [logoPreview, setLogoPreview] = useState('');
  const [error, setError] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [subscriptionPlan, setSubscriptionPlan] = useState(""); // Manage subscription plan state

  const handleTogglePasswordVisibility = () => {
    setShowPassword((prevShowPassword) => !prevShowPassword);
  };


  const navigate = useNavigate(); // Hook to programmatically navigate

  const handleSubmit = async (event) => {
    event.preventDefault();

    setIsLoading(true); // Start loading

    // Field Validation
    if (!firstName || !lastName || !email || !password || !organisationName || !mobile || !gstNo || !address) {
      showErrorToast("All fields are required!");
      setIsLoading(false);
      return;
    }
    if (!subscriptionPlan) {
      showErrorToast("please select your Subscriptions Plan")
    }

    // Mobile Validation
    const mobileRegex = /^[0-9]{10}$/;
    if (!mobileRegex.test(mobile)) {
      showErrorToast("Please enter a valid 10-digit mobile number.");
      setIsLoading(false);
      return;
    }

    // Pincode Validation
    const pincodeRegex = /^[0-9]{6}$/;
    if (!pincodeRegex.test(pincode)) {
      showErrorToast("Please enter a valid 6-digit pincode.");
      setIsLoading(false);
      return;
    }

    // Email Validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      showErrorToast("Please enter a valid email address.");
      setIsLoading(false);
      return;
    }

    if (!logo) {
      showErrorToast("Please upload your logo.");
      setIsLoading(false); // Stop loading
      return;
    }

    // Create FormData object for submitting the form
    const formData = new FormData();
    formData.append('firstName', firstName);
    formData.append('lastName', lastName);
    formData.append('email', email);
    formData.append('password', password);
    formData.append('organisationsName', organisationName);
    formData.append('mobile', mobile);
    formData.append('gstNo', gstNo);
    formData.append('address', address);
    formData.append('role', role);
    formData.append('pincode', pincode);
    formData.append('logoImage', logo);
    formData.append('subscriptionPlan', subscriptionPlan);

    console.log("subscptions lani nsis", subscriptionPlan);


    try {
      const response = await registerCustomers(formData);
      console.log(response);
      if (response?.message === 'Customer created successfully') {
        showSuccessToast('Registration successful!');
        navigate('/login'); // Navigate to the login page
      } else {
        showErrorToast(response?.message || 'Something went wrong.');
      }
    } catch (error) {
      console.log(error);
      showErrorToast(error);
    } finally {
      setIsLoading(false); // Stop loading
    }
  };


  const handleLogoChange = (event) => {
    const file = event.target.files[0];
    validateAndSetLogo(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    validateAndSetLogo(file);
  };

  const validateAndSetLogo = (file) => {
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only JPG, PNG, or GIF are allowed.');
      setLogo(null);
      setLogoPreview('');
      return;
    }

    setError('');
    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };


  return (
    <ThemeProvider theme={defaultTheme}>
      <Container component="main" maxWidth="md"> {/* Increased maxWidth for larger container */}
        <CssBaseline />
        <ToastContainer />
        <Box
          sx={{
            // marginTop: ,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Images />
          <Typography sx={{ fontFamily: 'Poppins, sans-serif', color: '#1976d2' }} component="h1" variant="h5">
            Register Here
          </Typography>
          <Box component="form" noValidate onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <Grid container spacing={2}>


              <Grid item xs={12} sm={6}>
                <TextField
                  autoComplete="given-name"
                  name="firstName"
                  required
                  fullWidth
                  id="firstName"
                  label="First Name"
                  autoFocus
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  sx={{
                    borderRadius: '20px', // Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon sx={{ color: '#1976d2' }} /> {/* Icon inside the TextField */}
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="lastName"
                  label="Last Name"
                  name="lastName"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  sx={{
                    borderRadius: '20px', // Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <TocIcon sx={{ color: '#1976d2' }} /> {/* Icon inside the TextField */}
                      </InputAdornment>
                    ),
                  }} // Increased width
                />
              </Grid>

              {/* Inline Email and Password Fields */}
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value.trim().toLowerCase())} // Normalize to lowercase
                  error={email.length > 0 && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)} // Email validation
                  helperText={
                    email.length > 0 && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)
                      ? "Please enter a valid email address."
                      : ""
                  }
                  sx={{
                    borderRadius: '20px', // Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <MarkEmailReadIcon sx={{ color: '#1976d2' }} /> {/* Email Icon */}
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>


              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? "text" : "password"} // Toggle between text and password
                  id="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={
                    password.length > 0 &&
                    !/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
                      password
                    )
                  } // Error if validation fails
                  helperText={
                    password.length > 0 &&
                      !/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
                        password
                      )
                      ? "Password must be at least 8 characters, include a letter, a number, and a special character."
                      : ""
                  } // Validation error message
                  sx={{
                    width: "100%",
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2, // Rounded corners for the border
                      "& fieldset": {
                        borderColor: "#67b5f5", // Default border color
                      },
                      "&:hover fieldset": {
                        borderColor: "#1976d2", // Border color on hover
                      },
                      "&.Mui-focused fieldset": {
                        borderColor: "#1976d2", // Border color when focused
                      },
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOpenIcon sx={{ color: "#67b5f5" }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleTogglePasswordVisibility}
                          onMouseDown={(e) => e.preventDefault()} // Prevent focus loss
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>


              {/* Organisation Name Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="organisationName"
                  label="Organisation Name"
                  name="organisationName"
                  value={organisationName}
                  onChange={(e) => setOrganisationName(e.target.value)}
                  sx={{
                    borderRadius: '20px',// Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <DomainDisabledRoundedIcon sx={{ color: '#1976d2' }} /> {/* Icon inside the TextField */}
                      </InputAdornment>
                    ),
                  }} // Increased width
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="mobile"
                  label="Mobile"
                  name="mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => {
                    const value = e.target.value;
                    // Restrict input to numbers and a maximum of 10 digits
                    if (/^\d{0,10}$/.test(value)) {
                      setMobile(value);
                    }
                  }}
                  error={mobile.length > 0 && mobile.length < 10} // Error if less than 10 digits
                  helperText={
                    mobile.length > 0 && mobile.length < 10
                      ? "Mobile number must be exactly 10 digits."
                      : ""
                  }
                  sx={{
                    borderRadius: '20px', // Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LocalPhoneRoundedIcon sx={{ color: '#1976d2' }} /> {/* Icon inside the TextField */}
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>


              {/* GST No. Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="gstNo"
                  label="GST No."
                  name="gstNo"
                  value={gstNo}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^[a-zA-Z0-9]{0,15}$/.test(value)) {
                      setGstNo(value);
                    }
                  }}
                  error={gstNo.length > 0 && gstNo.length < 15} // Error if less than 15 digits
                  helperText={
                    gstNo.length > 0 && gstNo.length < 15
                      ? "Gst number must be exactly 15 digits."
                      : ""
                  }

                  sx={{
                    borderRadius: '20px', // Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <GavelRoundedIcon sx={{ color: '#1976d2' }} /> {/* Icon inside the TextField */}
                      </InputAdornment>
                    ),
                  }} // Increased width
                />
              </Grid>
              {/* Pincode Field */}
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  id="pincode"
                  label="Pincode"
                  name="pincode"
                  type="number"
                  value={pincode}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^\d{0,6}$/.test(value)) {
                      setPincode(value);

                    }
                  }}

                  error={pincode.length > 0 && pincode.length !== 6}

                  helperText={
                    pincode.length > 0 && pincode.length !== 6

                      ? "Pincode must be exactly 6 digits."
                      : ""
                  }

                  sx={{
                    borderRadius: '20px', // Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonPinCircleRoundedIcon sx={{ color: '#1976d2' }} /> {/* Icon inside the TextField */}
                      </InputAdornment>
                    ),
                  }} // Increased width
                />
              </Grid>

              {/* Address Field */}
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  id="address"
                  label="Address"
                  name="address"
                  multiline
                  rows={2.5}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  sx={{
                    borderRadius: '20px', // Adding border radius
                    fontFamily: 'Poppins, sans-serif', // Apply Poppins font family globally
                    '& .MuiOutlinedInput-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to input field
                      borderRadius: '20px', // Apply border radius to the input field
                    },
                    '& .MuiInputLabel-root': {
                      fontFamily: 'Poppins, sans-serif', // Apply font to label
                    },
                    // Autofill styling
                    "& input:-webkit-autofill": {
                      backgroundColor: "white !important", // Set autofill background to white
                      WebkitBoxShadow: "0 0 0 1000px white inset !important", // Prevent blue background and set white
                      color: "black !important", // Ensure text remains black for autofill
                    },
                    "& input:-moz-autofill": {
                      backgroundColor: "white !important", // For Firefox autofill
                      color: "black !important", // Ensure text is visible
                    },
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <HomeRoundedIcon sx={{ color: '#1976d2' }} /> {/* Icon inside the TextField */}
                      </InputAdornment>
                    ),
                  }} // Increased width
                />
              </Grid>
              <Grid item xs={12}>

                <Box
                  sx={{
                    border: '2px dashed #1976d2',
                    borderRadius: '20px',
                    padding: '1.5em',
                    textAlign: 'center',
                    backgroundColor: '#f5f5f5',
                    position: 'relative',
                    cursor: 'pointer',
                    fontFamily: 'Poppins, sans-serif',
                    '&:hover': {
                      backgroundColor: '#e8eaf6',
                    },
                  }}
                  onClick={() => document.getElementById('image_file_input').click()}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                >
                  <input
                    id="image_file_input"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={handleLogoChange}
                  />
                  {!logoPreview ? (
                    <>
                      <Typography
                        variant="body1"
                        sx={{
                          color: '#1976d2',
                          fontWeight: 'bold',
                          textTransform: 'uppercase',
                        }}
                      >
                        Drag & Drop Your  Company Logo Here
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ marginTop: '0.5em' }}
                      >
                        or click to select a file
                      </Typography>
                      <Typography
                        variant="caption"
                        display="block"
                        color="text.secondary"
                        sx={{ marginTop: '0.5em' }}
                      >
                        Only JPG, PNG, or GIF files allowed.
                      </Typography>
                    </>
                  ) : (
                    <img
                      src={logoPreview}
                      alt="Logo Preview"
                      style={{
                        maxHeight: '150px',
                        maxWidth: '100%',
                        objectFit: 'contain',
                        borderRadius: '8px',
                        boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
                      }}
                    />
                  )}
                </Box>
                {error && (
                  <Typography
                    variant="body2"
                    color="error"
                    align="center"
                    sx={{ marginTop: '0.5em' }}
                  >
                    {error}
                  </Typography>
                )}
                {logo && !error && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    align="center"
                    sx={{ marginTop: '1em' }}
                  >
                    Selected File: {logo?.name}
                  </Typography>
                )}
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="h5"
                  align="center"
                  gutterBottom
                  sx={{ fontWeight: "bold", color: "#1976d2", mb: 3 }}
                >
                  Choose Our Plan to Kickstart Your Business
                </Typography>

                <Grid container spacing={4} justifyContent="center">
                  {/* Bronze Plan */}
                  <Grid item xs={12} sm={3}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        borderRadius: 3,
                        boxShadow:
                          subscriptionPlan === "1-month"
                            ? "0 4px 20px rgba(25, 118, 210, 0.5)"
                            : "0 2px 10px rgba(0, 0, 0, 0.1)",
                        p: 4,
                        textAlign: "center",
                        border:
                          subscriptionPlan === "1-month"
                            ? "3px solid #1976d2"
                            : "3px solid transparent",
                        backgroundColor:
                          subscriptionPlan === "1-month" ? "#fff8e1" : "#ffffff",
                        minHeight: "280px",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          boxShadow: "0 6px 30px rgba(25, 118, 210, 0.7)",
                          transform: "translateY(-5px)",
                          borderImage: "linear-gradient(90deg, #ffd700, #1976d2) 1",
                        },
                        cursor: "pointer",
                      }}
                      onClick={() => setSubscriptionPlan("1-month")}
                    >
                      <FormControlLabel
                        control={<Radio checked={subscriptionPlan === "1-month"} />}
                        label=""
                        value="BRONZE"
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                        Bronze Plan
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                        Free Trial
                      </Typography>
                    </Box>
                  </Grid>

                  {/* Silver Plan */}
                  <Grid item xs={12} sm={3}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        borderRadius: 3,
                        boxShadow:
                          subscriptionPlan === "3-months"
                            ? "0 4px 20px rgba(25, 118, 210, 0.5)"
                            : "0 2px 10px rgba(0, 0, 0, 0.1)",
                        p: 4,
                        textAlign: "center",
                        border:
                          subscriptionPlan === "3-months"
                            ? "3px solid #1976d2"
                            : "3px solid transparent",
                        backgroundColor:
                          subscriptionPlan === "3-months" ? "#e3f2fd" : "#ffffff",
                        minHeight: "280px",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          boxShadow: "0 6px 30px rgba(25, 118, 210, 0.7)",
                          transform: "translateY(-5px)",
                          borderImage: "linear-gradient(90deg, #b3e5fc, #1976d2) 1",
                        },
                        cursor: "pointer",
                      }}
                      onClick={() => setSubscriptionPlan("3-months")}
                    >
                      <FormControlLabel
                        control={<Radio checked={subscriptionPlan === "3-months"} />}
                        label=""
                        value="SILVER"
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                        Silver Plan
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                        ₹370 for 3 Months
                      </Typography>
                    </Box>
                  </Grid>

                  {/* Gold Plan */}
                  <Grid item xs={12} sm={3}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        borderRadius: 3,
                        boxShadow:
                          subscriptionPlan === "6-months"
                            ? "0 4px 20px rgba(25, 118, 210, 0.5)"
                            : "0 2px 10px rgba(0, 0, 0, 0.1)",
                        p: 4,
                        textAlign: "center",
                        border:
                          subscriptionPlan === "6-months"
                            ? "3px solid #1976d2"
                            : "3px solid transparent",
                        backgroundColor:
                          subscriptionPlan === "6-months" ? "#ffe0b2" : "#ffffff",
                        minHeight: "280px",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          boxShadow: "0 6px 30px rgba(25, 118, 210, 0.7)",
                          transform: "translateY(-5px)",
                          borderImage: "linear-gradient(90deg,rgb(255, 160, 36), #1976d2) 1",
                        },
                        cursor: "pointer",
                      }}
                      onClick={() => setSubscriptionPlan("6-months")}
                    >
                      <FormControlLabel
                        control={<Radio checked={subscriptionPlan === "6-months"} />}
                        label=""
                        value="GOLD"
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                        Gold Plan
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                        ₹620 for 6 Months
                      </Typography>
                    </Box>
                  </Grid>

                  {/* Platinum Plan */}
                  <Grid item xs={12} sm={3}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        borderRadius: 3,
                        boxShadow:
                          subscriptionPlan === "1-year"
                            ? "0 4px 20px rgba(25, 118, 210, 0.5)"
                            : "0 2px 10px rgba(0, 0, 0, 0.1)",
                        p: 4,
                        textAlign: "center",
                        border:
                          subscriptionPlan === "1-year"
                            ? "3px solid #1976d2"
                            : "3px solid transparent",
                        backgroundColor:
                          subscriptionPlan === "1-year" ? "#d1c4e9" : "#ffffff",
                        minHeight: "280px",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          boxShadow: "0 6px 30px rgba(25, 118, 210, 0.7)",
                          transform: "translateY(-5px)",
                          borderImage: "linear-gradient(90deg, #9575cd, #1976d2) 1",
                        },
                        cursor: "pointer",
                      }}
                      onClick={() => setSubscriptionPlan("1-year")}
                    >
                      <FormControlLabel
                        control={<Radio checked={subscriptionPlan === "1-year"} />}
                        label=""
                        value="PLATINUM"
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                        Platinum Plan
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                        ₹1200 for one Year
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>

            </Grid>
            <Button
              type="submit"
              fullWidth

              variant="contained"
              sx={{ mt: 3, borderRadius: '12px', mb: 2, fontFamily: 'Poppins, sans-serif' }}
              disabled={isLoading} // Disable button while loading
            >
              {isLoading ? (
                <CircularProgress size={24} color="inherit" /> // Show spinner
              ) : (
                'Sign Up' // Show text when not loading
              )}
            </Button>
            <Grid container justifyContent="flex-end">
              <Grid item>
                <Link sx={{ fontFamily: 'Poppins, sans-serif' }} href="/login" variant="body2">
                  Already have an account? Sign in
                </Link>
              </Grid>
            </Grid>
          </Box>
        </Box>
        <Copyright sx={{ mt: 5 }} />
      </Container>
    </ThemeProvider>
  );
}

function Copyright(props) {
  return (
    <Typography variant="body2" color="text.secondary" align="center" {...props}>
      {'Copyright © '}
      <Link sx={{ fontFamily: 'Poppins, sans-serif' }} color="inherit" href="https://mui.com/">
        Xetabots.com
      </Link>{' '}
      {new Date().getFullYear()}
      {'.'}
    </Typography>
  );
}