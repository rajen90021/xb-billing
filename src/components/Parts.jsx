import React, { useEffect, useState } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Modal,
  TextField,
  styled,

  Tooltip,
  Checkbox,
  Typography,
  Select,
  MenuItem,
  TablePagination,
  FormControl,
  InputLabel,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloseIcon from '@mui/icons-material/Close';

import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Swal from 'sweetalert2';

import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { useDispatch, useSelector } from 'react-redux';
import { Chip, IconButton, Grid } from '@mui/material';
import { showErrorToast, showSuccessToast } from '../helper/toast';
import { brandOptions, initialCarBrands, initialProductData } from '../constant/constant';
import { appbarcolor } from "../Services/Constants/Color";
import { buttoncolor } from './../Services/Constants/Color';
import { deleteProductBasedOnProductIdAndCustomerId, getAllProductOnCustomerId, updateProduct } from '../Services/Product.service';
import { useNavigate } from 'react-router-dom';
import { addProductToCart } from './../Services/Cart.Service';
import { fetchCartLength, incrementItemCount } from '../Redux/cartslice';
import { getSubscriptionBasedOnCustomerId } from '../Services/admin.service';
import SubscriptionStatus from '../helper/SubscriptionMessage';
import * as XLSX from 'xlsx';



const FixedHeaderTableContainer = styled(TableContainer)(({ theme }) => ({
  height: '540px',
  width: '100%',
  overflowY: 'auto',
  overflowX: 'hidden',
  '&::-webkit-scrollbar': {
    width: '8px',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.grey[400],
    borderRadius: '4px',
  },
  '&::-webkit-scrollbar-track': {
    background: theme.palette.grey[200],
  },
}));

const Parts = () => {
  const [products, setProducts] = useState([]); // Initialize with an empty array
  const [open, setOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [selected, setSelected] = useState([]);
  const [searchQuery, setSearchQuery] = useState(""); // State for search query
  const [sortConfig, setSortConfig] = useState({ key: '', direction: 'ascending' });
  const [openbrand, setOpenbrand] = React.useState(false);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [error, setError] = useState(''); // Added state for error handling
  const user = useSelector((state) => state.auth.user);
  // State to manage loading state for saving the product
  const [loading, setLoading] = useState(false);

  const customerId = user.id;
  const [subscription, setSubscription] = useState('');
  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const fetchedSubscription = await getSubscriptionBasedOnCustomerId(customerId);
        setSubscription(fetchedSubscription.data.status);
      } catch (error) {
        console.error("Error fetching subscription:", error);
      }
    };
    if (customerId) {
      fetchSubscription();
    }
  }, [customerId]);

  const [stockFilter, setStockFilter] = useState(''); // State for stock filter
  const navigate = useNavigate();
  // Pagiation states


  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [updatedProductData, setUpdatedProductData] = useState({
    productName: '',
    productNo: '',
    productQuantity: '',
    price: '',
    salePrice: '',
    brand: '',
    description: '',
    productImage: null,
  })


  // Fetching products from the API
  useEffect(() => {
    const fetchProducts = async () => {
      // Get user details from Redux store
      try {
        const customerId = user.id; // Replace with actual customerId if needed
        const fetchedProducts = await getAllProductOnCustomerId(customerId);
        // Sort products by 'createdAt' in descending order (most recent first)
        const sortedProducts = fetchedProducts
          .filter(product => product.createdAt) // Filter out products without a valid createdAt
          .sort((a, b) => {
            const timeA = a.createdAt._seconds * 1000 + a.createdAt._nanoseconds / 1000000;
            const timeB = b.createdAt._seconds * 1000 + b.createdAt._nanoseconds / 1000000;
            return timeB - timeA;
          });


        setProducts(sortedProducts);

        console.log("product details", fetchProducts)
        console.log("fetch product s", fetchedProducts);
      } catch (err) {
        setError(err.message); // Set error if something went wrong
        toast.error('Failed to fetch products.'); // Display an error toast
      }
    };

    fetchProducts(); // Call fetchProducts function
  }, [user.id]);

  const handleOpenModal = (product) => {
    setCurrentProduct(product);
    setUpdatedProductData({
      ...updatedProductData,
      productName: product.productName,
      productNo: product.productNo,
      productQuantity: product.productQuantity,
      price: product.price,
      salePrice: product.salePrice,
      brand: product.brand,
      description: product.description,
      productImage: null,
    });
    setOpen(true);
  };

  const handleCloseModal = () => {
    setOpen(false);
  };


  const firestoreTimestampToDate = (timestamp) => {
    const date = new Date(0); // Start with epoch time (1970-01-01)
    date.setSeconds(timestamp._seconds);
    date.setMilliseconds(timestamp._nanoseconds / 1000000); // Convert nanoseconds to milliseconds
    return date;
  };

  const handleStockFilter = (status) => {
    setStockFilter(status);
  };

  const handleChangee = (event) => {
    const value = event.target.value;
    setSelectedBrand(value); // Update state
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      const allProductIds = products.map(product => product.id);
      setSelected(allProductIds);
      console.log('Selected all products:', allProductIds); // Log all selected product IDs
    } else {
      setSelected([]);
      console.log('Deselected all products'); // Log deselection of all products
    }
  };
  const handleCheckboxChange = (productId) => {
    console.log('Product ID:', productId); // Log the product ID
    handleSelect(productId); // Call the existing handler for selection
  };
  // Handle individual checkbox selection
  const handleSelect = (productId) => {
    const newSelected = selected.includes(productId)
      ? selected.filter(id => id !== productId)
      : [...selected, productId];
    setSelected(newSelected);
    console.log("Selected product ID:", productId);  // Print individual product ID
  };
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearchQuery =
      product.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.productNo.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStockFilter =
      stockFilter === 'in-stock'
        ? product.productQuantity > 0
        : stockFilter === 'out-of-stock'
          ? product.productQuantity <= 0
          : true;

    return matchesSearchQuery && matchesStockFilter;
  });

  const displayedProducts = filteredProducts.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );
  const dispatch = useDispatch();

  const itemCount = useSelector((state) => state.cart.itemCount);


  const handleAddToCart2 = async () => {
    if (selected.length === 0) {
      toast.error("No products selected.");
      return;
    }

    try {
      const customerId = user.id; // Get customer ID from Redux state
      for (let productId of selected) {
        const result = await addProductToCart(customerId, productId, 1); // Add one quantity for each selected product

        // if (!result.success) {
        //   toast.error(`Failed to add product ID ${productId} to cart.`);
        // }
        if (result.isNewItem) {
          dispatch(incrementItemCount(1)); // Increment cart item count
          console.log("Item count incremented");
        }
      }


      // dispatch(incrementItemCount(selected.length)); // Increment cart item count
      // toast.success("Selected products added to cart successfully.");
    } catch (error) {
      console.error("Error adding products to cart:", error);
      // toast.error("An error occurred while adding the products to the cart.");
    }
  };


  const handleAddToCart = async (product) => {
    if (!product || !product.id) {
      console.error("Invalid product object:", product);
      toast.error("Failed to add product to cart. Missing product information.");
      return;
    }

    try {
      const customerId = user.id; // Replace with actual customer ID
      const result = await addProductToCart(customerId, product.id, 1); // Add one quantity

      if (result.success) {
        // Only increment item count if the item is newly added
        if (result.isNewItem) {
          dispatch(incrementItemCount(1)); // Increment itemCount in Redux only once
          console.log("Item count incremented");
        } else {
          console.log("Product quantity updated, no need to increment item count");
        }
      } else {
        console.error("Failed to add item:", result.message);
      }
    } catch (error) {
      console.error("Error adding product to cart:", error);
      toast.error("An error occurred while adding the product to the cart.");
    }
  };




  const handleAddPart = () => {
    navigate('/customer/dashboard/add-part'); // Navigate to the AddPart page
  };


  const handleEdit = async (event, productId) => {
    event.preventDefault(); // Prevent default form submission
    setLoading(true); // Set loading to true while saving

    const updatedProduct = {
      productName: updatedProductData.productName,
      productNo: updatedProductData.productNo,
      productQuantity: updatedProductData.productQuantity,
      price: updatedProductData.price,
      salePrice: updatedProductData.salePrice,
      brand: updatedProductData.brand,
      description: updatedProductData.description,
      productImage: updatedProductData.productImage,
    };

    try {
      const updatedProductDetails = await updateProduct(user.id, productId, {
        ...updatedProduct,
        productImage: updatedProduct.productImage || currentProduct.productImage,  // Keep old image if new one is not provided
      });
    
      if (updatedProductDetails) {
        setProducts((prevProducts) =>
          prevProducts.map((product) =>
            product.id === updatedProductDetails.id ? updatedProductDetails : product
          )
        );
        showSuccessToast("Product updated successfully!");
        setLoading(false);  // Stop loading after update
        setOpen(false);  // Close modal after successful update
      } else {
        showErrorToast("Failed to update product.");
      }
    } catch (error) {
      setLoading(false);  // Stop loading in case of error
      showErrorToast("An error occurred while updating the product.");
    }
    
  };


  const handleDelete = async (productId) => {
    console.log("product id:", productId)
    try {
      // Show a SweetAlert confirmation dialog
      const { isConfirmed } = await Swal.fire({
        title: "Are you sure?",
        text: `Do you want to delete the product with ID: ${productId.productName}? This action cannot be undone.`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
      });

      // If the user confirms, proceed with deletion
      if (isConfirmed) {
        // Call the function to delete the product
        const result = await deleteProductBasedOnProductIdAndCustomerId(user.id, productId.id);
        console.log("delete result:", result)
        // If deletion was successful, show a success toast
        if (result.status) {
          showSuccessToast("Product deleted successfully!");

          // Optionally, update the state to remove the deleted product from the list
          setProducts(prevProducts => prevProducts.filter(product => product.id !== productId.id));

          // Fetch the updated cart length
          dispatch(fetchCartLength(user.id));
        }
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error(error.message || "An error occurred while deleting the product.");
    }
  };
  // Define a function that logs the product ID to the console

  // If subscription is expired or pending, show the message
  if (subscription === 'expired' || subscription === 'pending') {
    return <SubscriptionStatus subscription={subscription} />
  }

  const handleDownloadOutOfStock = () => {
    
    const outOfStockProducts = products.filter(product => product.productQuantity <= 0);

    if (outOfStockProducts.length === 0) {
      toast.info("No out-of-stock products available for download.");
      return;
    }
  
    const filteredProducts = outOfStockProducts.map(({ id,createdAt,updatedAt,customerId, ...rest }) => rest);
  
    const worksheet = XLSX.utils.json_to_sheet(filteredProducts, {
      header: ['productName', 'productNo', 'productQuantity', 'price', 'salePrice', 'brand', 'description'],
    });
  
  
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Out of Stock Products');
  
    
    const excelFileName = 'out_of_stock_products.xlsx';
    XLSX.writeFile(workbook, excelFileName);
  };
  
  

  return (
    <Box sx={{ marginTop: -1, width: '100%', overflow: 'hidden' }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        sx={{ paddingLeft: 0, paddingRight: 0, marginBottom: '20px' }}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Typography
            className="poppins-extrabold"
            sx={{
              fontFamily: 'Poppins, sans-serif',
              fontSize: '36px',
              fontWeight: 'bold',
            }}
          >
            Products
          </Typography>

          {/* Stock Filters */}
          <Chip
            label="In Stock"
            variant="outlined"
            style={{
              fontFamily: 'Poppins, sans-serif',
              color: stockFilter === 'in-stock' ? 'green' : undefined,
              borderColor: 'green',
            }}
            onClick={() => handleStockFilter('in-stock')}
          />
          <Chip
            label="Out of Stock"
            variant="outlined"
            style={{
              fontFamily: 'Poppins, sans-serif',
              color: stockFilter === 'out-of-stock' ? 'red' : undefined,
              borderColor: 'red',
            }}
            onClick={() => handleStockFilter('out-of-stock')}
          />
        </Box>

        {/* Right Section */}
        <Box display="flex" gap={2} alignItems="center">
          {selected.length > 0 && (
            <Button
              variant="contained"
              color="primary"
              onClick={handleAddToCart2}
              startIcon={<AddShoppingCartIcon />}
            >
              Add Selected to Cart
            </Button>
          )}
          {/* Search Bar */}
          <TextField
            size="small"
            variant="outlined"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ width: '300px' }}
          />

          {/* Add PART Button */}
          <Button
            onClick={handleAddPart}
            className="poppins-extrabold"
            variant="contained"
            sx={{
              fontFamily: 'Poppins, sans-serif',
              backgroundColor: appbarcolor,
              color: 'white',
              height: '40px',
            }}
            startIcon={<AddIcon />}
          >
            PRODUCTS
          </Button>
          <Button
            variant="contained"
            color="secondary"
            onClick={handleDownloadOutOfStock}
            sx={{ height: '40px', marginLeft: '10px' }}
          >
            Download Out of Stock Products
          </Button>

        </Box>
      </Box>

      <Box sx={{ paddingLeft: 0, marginTop: 5, marginBottom: '15px', width: '100%', overflow: 'hidden' }}>
        <FixedHeaderTableContainer component={Paper}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox">
                  <Checkbox
                    checked={selected.length === products.length}
                    onChange={handleSelectAll}
                    color="primary"
                  />
                </TableCell>


                <TableCell
                  sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Poppins, sans-serif' }}
                  onClick={() => handleSort('id')}
                >
                  ID
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Noto Sans' }}>Photo</TableCell>
                <TableCell
                  sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Noto Sans' }}
                  onClick={() => handleSort('createdAt')}
                >
                  Created At
                </TableCell>
                <TableCell
                  sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Noto Sans' }}
                  onClick={() => handleSort('productNo')}
                >
                  Product No
                </TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Poppins, sans-serif' }}>Product Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Poppins, sans-serif' }}>Quantity</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Poppins, sans-serif' }}>Price</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Poppins, sans-serif' }}>Sale Price</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Poppins, sans-serif' }}>Brand</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px', fontFamily: 'Poppins, sans-serif' }}>Description</TableCell>
                <TableCell sx={{ fontWeight: 'bold', fontSize: '18px' }}>Actions</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {displayedProducts.length > 0 ? (
                displayedProducts.map((product, index) => (
                  <TableRow key={product.id}>
                    <TableCell padding="checkbox">
                      <Checkbox checked={selected.includes(product.id)} onChange={() => handleSelect(product.id)} color="primary" />
                    </TableCell>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>
                      {product.productImage ? (
                        <img
                          src={product.productImage}
                          alt={product.productName}
                          style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '5px',
                            objectFit: 'cover', // Ensures the image fits within the given dimensions
                          }}
                          onError={(e) => e.target.src = '/path/to/default-image.jpg'} // Optional: fallback image if image fails to load
                        />
                      ) : (
                        <Typography variant="body2" sx={{ textAlign: 'center', color: 'grey' }}>
                          No Image
                        </Typography>
                      )}
                    </TableCell>


                    <TableCell>
                      {product.createdAt ? (
                        (() => {
                          // Convert Firestore Timestamp to a Date object
                          const createdDate = firestoreTimestampToDate(product.createdAt);
                          if (createdDate instanceof Date && !isNaN(createdDate)) {
                            return createdDate.toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            });
                          } else {
                            return 'Invalid Date';
                          }
                        })()
                      ) : (
                        'Invalid Date'
                      )}
                    </TableCell>

                    <TableCell sx={{ fontFamily: 'Poppins, sans-serif' }}>{product.productNo}</TableCell>
                    <TableCell sx={{ fontFamily: 'Poppins, sans-serif' }}>{product.productName}</TableCell>
                    <TableCell sx={{ fontFamily: 'Poppins, sans-serif' }}>{product.productQuantity}</TableCell>
                    <TableCell sx={{ fontFamily: 'Poppins, sans-serif' }}>₹{new Intl.NumberFormat('en-IN').format(product.price)}</TableCell>
                    <TableCell sx={{ fontFamily: 'Poppins, sans-serif' }}> ₹{new Intl.NumberFormat('en-IN').format(product.salePrice)}</TableCell>
                    <TableCell sx={{ fontFamily: 'Poppins, sans-serif' }}>{product.brand}</TableCell>
                    <TableCell sx={{ fontFamily: 'Poppins, sans-serif' }}>{product.description}</TableCell>
                    <TableCell>
                      <Tooltip title="Edit Product">
                        <IconButton color="primary" onClick={() => handleOpenModal(product)}>
                          <EditIcon />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Add to Cart">
                        <IconButton onClick={() => handleAddToCart(product)} style={{ color: 'green' }}>
                          <AddShoppingCartIcon />
                        </IconButton>
                      </Tooltip>

                      <Tooltip title="Delete Product">
                        <IconButton onClick={() => handleDelete(product)} style={{ color: 'red' }} >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>

                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={12} align="center">No products found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </FixedHeaderTableContainer>
      </Box>


      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredProducts.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />


      {/* Modal for editing product */}
      <Modal open={open} onClose={handleCloseModal}>
        <Box
          sx={{
            padding: 3,
            backgroundColor: 'white',
            maxWidth: 800,
            margin: 'auto',
            marginTop: '5%',
            borderRadius: 2,
            boxShadow: 3,
            maxHeight: '70vh',  // Ensure that the modal doesn't exceed 90% of the viewport height
            overflowY: 'auto',
          }}
        >
          <Typography variant="h5" sx={{ marginBottom: 3, fontWeight: 600 }}>
            Edit Product
          </Typography>
          <form onSubmit={(e) => handleEdit(e, currentProduct.id)}>
            <Grid container spacing={2}>
              {/* Row 1: Product Name and Product Number */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Product Name"
                  value={updatedProductData.productName}
                  onChange={(e) => setUpdatedProductData({ ...updatedProductData, productName: e.target.value })}
                  required
                  sx={{
                    marginBottom: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Product Number"
                  value={updatedProductData.productNo}
                  onChange={(e) => setUpdatedProductData({ ...updatedProductData, productNo: e.target.value })}

                  sx={{
                    marginBottom: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              {/* Row 2: Quantity and Price */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Quantity"
                  type="number"
                  value={updatedProductData.productQuantity}
                  onChange={(e) => setUpdatedProductData({ ...updatedProductData, productQuantity: e.target.value })}
                  required
                  sx={{
                    marginBottom: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Price"
                  type="number"
                  value={updatedProductData.price}
                  onChange={(e) => setUpdatedProductData({ ...updatedProductData, price: e.target.value })}
                  required
                  sx={{
                    marginBottom: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              {/* Row 3: Sale Price and Brand */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Sale Price"
                  type="number"
                  value={updatedProductData.salePrice}
                  onChange={(e) => setUpdatedProductData({ ...updatedProductData, salePrice: e.target.value })}
                  required
                  sx={{
                    marginBottom: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Brand"
                  value={updatedProductData.brand}
                  onChange={(e) => setUpdatedProductData({ ...updatedProductData, brand: e.target.value })}

                  sx={{
                    marginBottom: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              {/* Row 4: Description */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Description"
                  value={updatedProductData.description}
                  onChange={(e) => setUpdatedProductData({ ...updatedProductData, description: e.target.value })}

                  sx={{
                    marginBottom: 2,
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    },
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <Box sx={{ marginBottom: 3 }}>
                  <TextField
                    fullWidth
                    label="Image URL"
                    placeholder="https://example.com/image.jpg"
                    value={updatedProductData.productImage || ''}  // Display current product image URL
                    onChange={(e) =>
                      setUpdatedProductData((prevData) => ({
                        ...prevData,
                        productImage: e.target.value.trim() !== '' ? e.target.value : prevData.productImage  // Keep the existing image if the new input is empty
                      }))
                    }
                    variant="outlined"
                  />
                </Box>
              </Grid>





              {/* Action Buttons */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Button
                    variant="outlined"
                    color="secondary"
                    sx={{
                      padding: '12px 24px',
                      textTransform: 'none',
                      fontWeight: 'bold',
                      borderRadius: 1,
                      '&:hover': {
                        backgroundColor: '#f0f0f0',
                      },
                    }}
                    onClick={handleCloseModal}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    sx={{
                      padding: '12px 24px',
                      textTransform: 'none',
                      fontWeight: 'bold',
                      borderRadius: 1,
                      '&:hover': {
                        backgroundColor: '#388e3c',
                      },
                    }}
                  >
                    {loading ? (
                      <CircularProgress size={24} color="inherit" />
                    ) : (
                      'Save Changes'
                    )}
                  </Button>

                </Box>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>



    </Box>
  );
};

export default Parts;