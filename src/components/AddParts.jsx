import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Grid,
  Container,
  InputLabel,
  FormControl,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  Autocomplete,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { addProductToCustomer, uploadCSVFile } from '../Services/Product.service';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { showErrorToast, showSuccessToast } from '../helper/toast';
import { getAllBrands } from './../Services/Brands';

const AddPart = () => {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const customerIdd = user.id;
  const [formData, setFormData] = useState({
    productNo: '',
    productName: '',
    productQuantity: '',
    price: '',
    salePrice: '',
    brand: '',
    description: '',
    productImage: null,
  });

  const [loading, setLoading] = useState(false);
  const [isManual, setIsManual] = useState(true);
  const [csvFile, setCsvFile] = useState(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [fileMessage, setFileMessage] = useState('');
  const [open, setOpen] = React.useState(false);
  const [options, setOptions] = React.useState([]);
  const [brandloading, setBrandLoading] = useState(false);


  const handleOpen = async () => {
    setOpen(true);
    setBrandLoading(true);

    try {
      const customerId = customerIdd;
      const response = await getAllBrands(customerId);


      console.log("brand from add prodcuts 1", response);

      if (response?.brands && Array.isArray(response.brands)) {
        const formattedBrands = response.brands.map((brand) => ({
          BrandImage: brand.BrandImage,
          id: brand.id,
          name: brand.BrandName,
        }));
        console.log("brand from add prodcuts 2 ", formattedBrands);

        setOptions(formattedBrands);
      } else {
        console.error("Invalid brands data format:", response);
        setOptions([]); // Ensure it doesn't break in case of unexpected data structure
      }
    } catch (error) {
      console.error("Error fetching brands:", error);
    } finally {
      setBrandLoading(false);
    }
  };


  const handleClose = () => {
    setOpen(false);
  };

  const handleBrandChange = (event, newValue) => {
    setFormData((prev) => ({
      ...prev,
      brand: newValue ? newValue.name : "", // Store only the brand name
    }));
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === 'productImage') {
      setFormData({
        ...formData,
        [name]: files[0],
      });
    } else if (name === 'csvFile') {
      setCsvFile(files[0]);
      setFileMessage('You have selected a CSV/Excel file. Please ensure it follows the correct format.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (isManual) {
      try {
        const addedProduct = await addProductToCustomer(user?.id, {
          ...formData,
          customerId: user?.id,
        });

        // const addedProduct = await addProductToCustomer(user?.id, manualFormData);

        if (addedProduct.message) {
          showSuccessToast('Product added successfully!');
          setFormData({
            productNo: '',
            productName: '',
            productQuantity: '',
            price: '',
            salePrice: '',
            brand: '',
            description: '',
            productImage: null,
          });
          setCsvFile(null);
          setFileMessage('');
        } else {
          showErrorToast(addedProduct.message || 'Failed to add the product.');
        }
      } catch (error) {
        showErrorToast(error.message || 'An error occurred while adding the product.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFileUpload = async () => {
    if (!csvFile) {
      showErrorToast('Please select a CSV/Excel file to upload.');
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', csvFile);


      const response = await uploadCSVFile(user?.id, formData);

      if (response.message) {
        showSuccessToast('File uploaded successfully!');
        setCsvFile(null);
        setFileMessage('');
      } else {
        showErrorToast(response.message || 'Failed to upload the file.');


        if (response.errors && response.errors.length > 0) {
          response.errors.forEach((error) => showErrorToast(error));
        }
      }

    } catch (error) {
      showErrorToast(error.message || 'An error occurred while uploading the file.');
    } finally {
      setLoading(false);
    }
  };

  const renderImagePreview = () => {
    if (formData.productImage) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}>
          <img
            src={formData.productImage}
            alt="Preview"
            style={{ width: '150px', height: 'auto', borderRadius: 4 }}
          />
        </Box>
      );
    }
    return null;
  };


  return (
    <Container maxWidth="lg" sx={{ marginTop: 4 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          padding: 4,
          backgroundColor: 'white',
          borderRadius: 2,
          boxShadow: 3,
          position: 'relative',
        }}
      >
        <img
          src={user?.logoImage || '/images/default-logo.jpeg'}
          alt="Logo"
          style={{
            position: 'absolute',
            top: 40,
            right: 30,
            height: 120,
          }}
        />

        <Typography variant="h4" sx={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold', textAlign: 'center' }}>
          Add New Product
        </Typography>
        <Typography variant="body1" sx={{ fontFamily: 'Poppins, sans-serif', textAlign: 'center', color: 'gray' }}>
          Please fill in the details below to add a new part to the inventory.
        </Typography>

        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, marginBottom: 3 }}>
          <Button
            variant="outlined"
            onClick={() => setIsManual(true)}
            disabled={loading}
            sx={{
              backgroundColor: isManual ? '#1976d2' : 'transparent',
              color: isManual ? 'white' : 'initial',
              '&:hover': {
                backgroundColor: isManual ? '#1565c0' : 'transparent',
              },
            }}
          >
            Fill Manually
          </Button>
          <Button
            variant="outlined"
            onClick={() => setIsManual(false)}
            disabled={loading}
            sx={{
              backgroundColor: !isManual ? '#1976d2' : 'transparent',
              color: !isManual ? 'white' : 'initial',
              '&:hover': {
                backgroundColor: !isManual ? '#1565c0' : 'transparent',
              },
            }}
          >
            Upload CSV/Excel
          </Button>
        </Box>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {isManual ? (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Product Number"
                    name="productNo"
                    value={formData.productNo}
                    onChange={handleInputChange}
                    variant="outlined"

                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Product Name"
                    name="productName"
                    value={formData.productName}
                    onChange={handleInputChange}
                    variant="outlined"
                    required
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Quantity"
                    name="productQuantity"
                    type="number"
                    value={formData.productQuantity}
                    onChange={handleInputChange}
                    variant="outlined"
                    required
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Price"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleInputChange}
                    variant="outlined"
                    required
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Sale Price"
                    name="salePrice"
                    type="number"
                    value={formData.salePrice}
                    onChange={handleInputChange}
                    variant="outlined"
                    required
                    size="small"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Autocomplete
                    open={open}
                    onOpen={handleOpen}
                    onClose={handleClose}
                    options={options}
                    getOptionLabel={(option) => option.name} // Ensure only brand names are shown
                    isOptionEqualToValue={(option, value) => option.name === value}
                    loading={brandloading}
                    value={formData.brand && options.some((option) => option.name === formData.brand)
                      ? options.find((option) => option.name === formData.brand)
                      : { name: formData.brand }} // If formData.brand exists but doesn't match any option, treat it as a custom input
                    onChange={(event, newValue) => {
                      // Handle selection (either from options or a custom input)
                      setFormData(prevData => ({
                        ...prevData,
                        brand: newValue ? newValue.name : '' // If a value is selected, use its name; otherwise, clear the input
                      }));
                    }}
                    onInputChange={(event, newInputValue) => {
                      // Handle user input (typing custom value)
                      setFormData(prevData => ({
                        ...prevData,
                        brand: newInputValue // Update formData with the custom input value
                      }));
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Brand"
                        variant="outlined"
                        fullWidth
                        size="small"
                        InputProps={{
                          ...params.InputProps,
                          endAdornment: (
                            <>
                              {brandloading ? <CircularProgress color="inherit" size={20} /> : null}
                              {params.InputProps.endAdornment}
                            </>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>




                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    variant="outlined"
                    multiline
                    rows={4}

                    size="small"
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Product Image URL"
                    name="productImage"
                    value={formData.productImage}
                    onChange={handleInputChange}
                    variant="outlined"
                    placeholder="https://example.com/image.jpg"

                  />
                  {renderImagePreview()}
                </Grid>

              </>
            ) : (
              <Grid item xs={12}>
                <Typography variant="body2" color="textSecondary" sx={{ marginBottom: 2 }}>
                  Please ensure the CSV/Excel file follows this format:
                  <strong> productNo, productName, productQuantity, price, salePrice, brand, description, productImage</strong>.
                </Typography>
                <Box sx={{ marginBottom: 2 }}>
                  <Typography variant="body2" color="primary">
                    <a
                      href="/file/sampleFile.xlsx"
                      download
                      style={{ textDecoration: 'none', color: '#1976d2' }}
                    >
                      Download Sample File
                    </a>
                  </Typography>
                </Box>
                <FormControl fullWidth sx={{ marginBottom: 2 }}>
                  <InputLabel>Upload CSV/Excel</InputLabel>
                  <Button
                    variant="outlined"
                    component="label"
                    sx={{ padding: '10px', fontSize: '16px' }}
                    disabled={!acceptedTerms}
                  >
                    Choose File
                    <input
                      type="file"
                      name="csvFile"
                      onChange={handleFileChange}
                      accept=".csv, .xls, .xlsx"
                      hidden
                    />
                  </Button>
                </FormControl>
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        name="acceptedTerms"
                        color="primary"
                      />
                    }
                    label="I agree to the Terms and Conditions"
                  />
                </Grid>
                {fileMessage && (
                  <Typography variant="body2" color="warning.main">
                    {fileMessage}
                  </Typography>
                )}
              </Grid>
            )}
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', marginTop: 3 }}>
            <Button variant="outlined" onClick={() => navigate(-1)}>
              Back
            </Button>
            {isManual ? (
              <Button variant="contained" color="primary" type="submit" sx={{ width: '50%' }} disabled={loading}>
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Add PRODUCTS'}
              </Button>
            ) : (
              <Button
                variant="contained"
                color="secondary"
                sx={{ width: '50%' }}
                onClick={handleFileUpload}
                disabled={!csvFile || !acceptedTerms || loading}
              >
                {loading ? <CircularProgress size={24} color="inherit" /> : 'Upload File'}
              </Button>
            )}
          </Box>
        </form>
      </Box>

      <ToastContainer position="top-right" autoClose={5000} hideProgressBar={false} newestOnTop />
      <Box sx={{ marginTop: 2, textAlign: 'center', width: '100%' }}>
        <Typography sx={{ fontFamily: "'Poppins', sans-serif" }} variant="body2" color="text.secondary">
          Copyright@ Xetabots.com 2024
        </Typography>
      </Box>
    </Container>
  );
};

export default AddPart;