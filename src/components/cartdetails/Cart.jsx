import React, { useEffect, useState } from "react";
import { Box, Card, CardMedia, Typography, Button, Grid, Divider, IconButton, Dialog, Chip, DialogTitle, DialogContent, DialogActions, TextField, CircularProgress } from "@mui/material";
import Swal from "sweetalert2";
import CloseIcon from '@mui/icons-material/Close';
import { useDispatch, useSelector } from "react-redux";
import { getAllCartOfCustomer, removeProductFromCart, updateCartQuantityManually, updateProductQuantityInCart } from "../../Services/Cart.Service";
import { fetchCartLength } from "../../Redux/cartslice";
import BillingModal from "./BillingModal";
import { useNavigate } from "react-router-dom";

export const Cart = () => { // Accept customerId as a prop or fetch it somehow (e.g., from user context)

    const user = useSelector((state) => state.auth.user); // Access user from Redux
    const customerId = user?.id; // Extract customerId from the user object in the Redux store
    const dispatch = useDispatch();

    const [items, setItems] = useState([]);
    const [openBillingModal, setOpenBillingModal] = useState(false);
    const [isBillingModalOpen, setBillingModalOpen] = useState(false);
    const [totalPrice, setTotalPrice] = useState(0);
    const [invoiceNumber, setInvoiceNumber] = useState(false);
    const [manualQuantityLoading ,setManualQuantityLoading]= useState(false);
   const navigate = useNavigate();
    // Fetch cart items when the component mounts
    useEffect(() => {
        const fetchCartItems = async () => {
            const fetchedItems = await getAllCartOfCustomer(customerId);
            setItems(fetchedItems.cartItems || []);
            console.log(fetchedItems);
            console.log("Fetched items:", fetchedItems);
            console.log("Invoice number:", fetchedItems.invoiceNumber);
            setInvoiceNumber(fetchedItems.invoiceNumber);  // Set the invoice number

        };
        fetchCartItems();
    }, [customerId]); // Trigger re-fetch when customerId changes

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    const handleIncrement = async (item) => {
        try {

            const maxQuantity = item.productQuantity;

            // Check if the current quantity is already at or exceeds the maximum
            if (item.cartQuantity >= maxQuantity) {
                Swal.fire({
                    title: "Quantity Limit Reached",
                    text: `You can only purchase up to ${maxQuantity} units of this item.`,
                    icon: "info",
                    confirmButtonText: "OK",
                });
                return; // Prevent further execution
            }
            // Increment by 1
            const incrementedQuantity = 1;

            // Call the backend API to update the cart quantity
            await updateProductQuantityInCart(customerId, item.productId, incrementedQuantity);

            // Update the state immediately to reflect the change
            const updatedItems = items.map((cartItem) =>
                cartItem.productId === item.productId ? { ...cartItem, cartQuantity: cartItem.cartQuantity + incrementedQuantity } : cartItem
            );
            setItems(updatedItems);  // Update the local state
            dispatch(fetchCartLength(customerId));  // Update cart length in Redux
        } catch (error) {
            console.error("Error in handleIncrement:", error);
            // Optionally show a toast or message to the user
        }
    };

    const handleDecrement = async (item) => {
        try {
            // Decrement by 1

            if (item.cartQuantity <= 1) {
                Swal.fire({
                    title: "Cannot decrease quantity",
                    text: "Quantity cannot be less than 1.",
                    icon: "warning",
                });
                return; // Stop if the condition is met
            }
            const decrementedQuantity = -1;

            // Call the backend API to update the cart quantity
            await updateProductQuantityInCart(customerId, item.productId, decrementedQuantity);

            // Update the state immediately to reflect the change
            const updatedItems = items.map((cartItem) =>
                cartItem.productId === item.productId ? { ...cartItem, cartQuantity: cartItem.cartQuantity + decrementedQuantity } : cartItem
            );
            setItems(updatedItems);  // Update the local state
            dispatch(fetchCartLength(customerId));  // Update cart length in Redux
        } catch (error) {
            console.error("Error in handleDecrement:", error);
            // Optionally show a toast or message to the user
        }
    };

    const handleQuantityChange = async (event, item) => {
        // Handle quantity change from input field
        let newQuantity = parseInt(event.target.value);

        // Ensure the new quantity is valid (greater than 0 and less than available stock)
        if (newQuantity < 1) newQuantity = 1;
        if (newQuantity > item.productQuantity) newQuantity = item.productQuantity;
        setManualQuantityLoading(true)
        // Update the backend with the new quantity
        await updateCartQuantityManually(customerId, item.productId, newQuantity);
        setManualQuantityLoading(false)
        // Update the state immediately to reflect the change
        const updatedItems = items.map((cartItem) =>
            cartItem.productId === item.productId ? { ...cartItem, cartQuantity: newQuantity } : cartItem
        );
        setItems(updatedItems);  // Update the local state
        dispatch(fetchCartLength(customerId));  // Update cart length in Redux
    };


    const handleRemove = async (item) => {
        try {
            // Show confirmation dialog before proceeding with the removal
            const result = await Swal.fire({
                title: "Are you sure?",
                text: `You won't be able to revert this! Parts: ${item.productName}`,
                icon: "warning",
                showCancelButton: true,
                confirmButtonColor: "#3085d6",
                cancelButtonColor: "#d33",
                confirmButtonText: "Yes, delete it!",
            });

            // If the user confirmed the removal, proceed with the deletion
            if (result.isConfirmed) {
                // Call removeProductFromCart to remove the product
                await removeProductFromCart(customerId, item.productId);

                // If successful, filter out the removed item from the state
                const updatedItems = items.filter((cartItem) => cartItem.productId !== item.productId);
                setItems(updatedItems);

                // Dispatch an action to update the cart length
                dispatch(fetchCartLength(customerId));

                // Show success toast after item is removed
                Swal.fire(
                    'Deleted!',
                    'Your product has been removed from the cart.',
                    'success'
                );
            }
        } catch (error) {
            // Show error toast if the removal failed
            showErrorToast('Failed to remove product from cart.', 'error');
        }
    };


    const calculateTotalPrice = () => {
        const total = items.reduce((acc, item) => {
            const salePrice = parseFloat(item.salePrice) || 0;
            const cartQuantity = parseInt(item.cartQuantity, 10) || 0;

            return acc + salePrice * cartQuantity;
        }, 0);

        setTotalPrice(total);
    };
    useEffect(() => {
        calculateTotalPrice();
    }, [items]);
    const handleProceedToBilling = () => {
        setOpenBillingModal(true);
    };

    const handleCloseBillingModal = () => {
        setOpenBillingModal(false);
    };
    const handleConfirmBilling = (billingDetails) => {
        console.log("Billing Details:", billingDetails);

        // // Show the SweetAlert
        // Swal.fire('Billing Completed', '', 'success')
        //     .then(() => {
        //         // This will be triggered after the alert is closed (when user clicks 'OK')
        //         window.location.reload();  // Reload the page
        //     });

        handleCloseBillingModal();  // Close the billing modal
    };



    const handleNavigate =()=>{

        console.log("navigate   testing  ")
        navigate('/customer/dashboard/Parts');

    }

    return (
        <>
            <Box sx={{ padding: 2, maxWidth: '100%', margin: 'auto', height: '77vh', overflowY: 'auto' }}>
                <Typography variant="h4" sx={{ marginBottom: 2, marginTop: -2, textAlign: 'center', fontFamily: 'Poppins, sans-serif' }}>
                    YOUR CART
                </Typography>
                {items.length === 0 ? (
                    <>
                    {/* <Typography variant="h6" sx={{ textAlign: 'center', marginTop: 2, fontFamily: 'Poppins, sans-serif' }}>
                        Your cart is empty. Start adding Products!
                    </Typography> */}
 <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', height: '300px' }}>
       <img src="/images/noitem.gif" alt="No item found" style={{ width: '200px', height: 'auto' }} />
       <Typography variant="body1" style={{ marginTop: '20px', color: '#555', fontFamily: 'Poppins, sans-serif' }}>
         No Cart Item Avilable 
       </Typography>
       
     </div>

                       <Box sx={{ display: 'flex', justifyContent: 'center', marginTop: 2 }}>
      <Button
        variant="contained"
        color="primary"
        onClick={handleNavigate}
        sx={{
          padding: '10px 20px', // Custom padding for the button
          fontFamily: 'Poppins, sans-serif', // Consistent font family
          fontWeight: 'bold', // Bold text
          textTransform: 'none', // Prevent uppercase text transformation
          borderRadius: 3, // Rounded corners
          boxShadow: 2, // Shadow effect for depth
          transition: 'all 0.3s ease', // Smooth transition for hover effects
          '&:hover': {
            backgroundColor: '#005BB5', // Darker blue shade on hover
            boxShadow: 3, // Elevated shadow on hover
          },
        }}
      >
        Add Part
      </Button>
    </Box>

                    </>
                    
                ) : (
                    <Grid container spacing={2}>
                        {items.map(item => (
                            <Grid item xs={12} sm={6} md={4} lg={3} key={item.productId}>
                                <Card sx={{ display: 'flex', flexDirection: 'column', boxShadow: 3, transition: '0.3s', '&:hover': { boxShadow: 6 }, height: 'auto', minHeight: '250px' }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 1.5 }}>
                                        <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', fontFamily: 'Poppins, sans-serif', fontSize: { xs: '0.9rem', sm: '1.1rem' } }}>
                                            {item.productName}
                                        </Typography>
                                        <IconButton onClick={() => handleRemove(item)} sx={{ color: 'red', padding: '0', minWidth: '40px' }}>
                                            <CloseIcon fontSize="small" />
                                        </IconButton>
                                    </Box>
                                    <Divider sx={{ margin: '0', }} />
                                    <Box sx={{ display: 'flex', padding: 2, marginTop: 2 }}>
                                        <CardMedia
                                            component="img"
                                            sx={{ width: 120, height: 'auto', objectFit: 'contain' }}
                                            image={item.productImage}
                                            alt={item.productName}
                                        />
                                        <Box sx={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', paddingLeft: 2, flexGrow: 1 }}>
                                            <Box sx={{ marginBottom: 2 }}>
                                                <Box display="flex" justifyContent="space-between" sx={{ marginBottom: 1 }}>
                                                    <Typography color="text.secondary" sx={{ fontFamily: 'Poppins, sans-serif' }}>Product No:</Typography>
                                                    <Typography sx={{ fontFamily: 'Poppins, sans-serif' }}>{item.productNo}</Typography>
                                                </Box>
                                                <Box display="flex" justifyContent="space-between" sx={{ marginBottom: 1 }}>
                                                    <Typography color="text.secondary" sx={{ fontFamily: 'Poppins, sans-serif' }}>Price:</Typography>
                                                    <Typography sx={{ fontFamily: 'Poppins, sans-serif', color: 'green' }}>₹{item.salePrice}</Typography>
                                                </Box>
                                                <Box display="flex" justifyContent="space-between">
                                                    <Typography color="text.secondary" sx={{ fontFamily: 'Poppins, sans-serif' }}>Brand:</Typography>
                                                    <Typography sx={{ fontFamily: 'Poppins, sans-serif' }}>{item.brand}</Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Divider sx={{ margin: '0', }} />
                                    <Box display="flex" alignItems="center" justifyContent="space-between" sx={{ padding: 2, marginTop: -1 }}>
                                        <Box display="flex" alignItems="center">
                                            <Button onClick={() => handleDecrement(item)} variant="outlined" color="primary" size="small" sx={{ minWidth: '30px', padding: '4px 8px', height: '36px' }}>-</Button>
                                            <TextField
                                                type="number"
                                                value={item.cartQuantity}
                                                onChange={(e) => handleQuantityChange(e, item)}
                                                inputProps={{
                                                    min: 1,
                                                    max: item.productQuantity,
                                                    pattern: "[0-9]*",
                                                }}
                                                variant="outlined"
                                                size="small"
                                                sx={{
                                                    width: '50px',
                                                    height: '36px',
                                                    margin: '0 10px',
                                                    '& input': {
                                                        textAlign: 'center',
                                                        padding: '0',
                                                    },
                                                    '& .MuiOutlinedInput-root': {
                                                        height: '36px',
                                                    },
                                                }}
                                            />
                                            <Button onClick={() => handleIncrement(item)} variant="outlined" color="primary" size="small" sx={{ minWidth: '30px', padding: '4px 8px', height: '36px' }}>+</Button>
                                        </Box>

                                        {manualQuantityLoading && (
    <CircularProgress 
      size={18} 
      sx={{ marginLeft: 1 }} // ✅ Small inline loader
    />
  )}
                                    </Box>
                                </Card>
                            </Grid>
                        ))}
                    </Grid>
                )}
            </Box>

            {items.length > 0 && (
                <Box
                    sx={{
                        padding: 2,
                        backgroundColor: '#f5f5f5',
                        position: 'sticky',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}
                >
                    <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
                        <Typography variant="h5" sx={{ fontWeight: 'bold', fontFamily: 'Poppins, sans-serif' }}>
                            Total Amount: ₹{totalPrice.toFixed(2)}
                        </Typography>
                        <Typography variant="h6" sx={{ fontFamily: 'Poppins, sans-serif' }}>
                            Item Count: {items.reduce((acc, item) => acc + item.cartQuantity, 0)}
                        </Typography>
                    </Box>
                    <Button
                        variant="contained"
                        color="primary"
                        sx={{
                            backgroundColor: "green",
                            color: 'white',
                            marginTop: { xs: 2, sm: 0 },
                            minWidth: '150px',
                            padding: '10px', // Increase padding for better touch targets
                            fontSize: { xs: '0.875rem', sm: '1rem' }, // Responsive font size
                            opacity: totalPrice === 0 ? 0.5 : 1, // Slightly fade when disabled
                            cursor: totalPrice === 0 ? "not-allowed" : "pointer",
                        }}
                        onClick={handleProceedToBilling}
                        disabled={totalPrice === 0}
                    >
                        Bill now
                    </Button>
                </Box>

            )}
            <BillingModal
                open={openBillingModal}
                onClose={handleCloseBillingModal}
                onConfirm={handleConfirmBilling}
                invoiceNumber={invoiceNumber}  // Pass invoiceNumber here

            />


        </>
    );
};
