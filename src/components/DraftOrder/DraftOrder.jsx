import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Button, Grid, Modal, Box, Paper, Chip, CircularProgress, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, TextField } from '@mui/material';
import { useSelector } from 'react-redux';
import { getDraftOrderOfCustomer, placeDraftOrder, deleteDraftOrder, updateProductQuantityOfDraft, deleteProductFromDraftOrder } from '../../Services/draftOrder.service';
import Swal from 'sweetalert2';
import { getSubscriptionBasedOnCustomerId } from '../../Services/admin.service';
import SubscriptionStatus from '../../helper/SubscriptionMessage';
import { IconButton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DraftOrderModal from './DraftOrderVIew';
import { Edit, Delete } from "@mui/icons-material"; // Import icons
const DraftOrder = () => {
  const [orders, setOrders] = useState([]); // To store the orders
  const [loading, setLoading] = useState(true); // To handle loading state
  const [error, setError] = useState(null); // To handle errors
  const [selectedOrder, setSelectedOrder] = useState(null); // To store selected order for modal
  const [openModal, setOpenModal] = useState(false); // To control the modal visibility
  const user = useSelector((state) => state.auth.user); // Get user details from Redux store

  const [isQuantityModalOpen, setIsQuantityModalOpen] = useState(false);
  const [selectedOrderForQuantityUpdate, setSelectedOrderForQuantityUpdate] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeletingProduct, setIsDeletingProduct] = useState(false);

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



    const fetchOrders = async () => {
      const customerId = user.id; // Replace with the actual customer ID
      try {
        // Call the function to get draft orders
        const draftOrders = await getDraftOrderOfCustomer(customerId);

        if (Array.isArray(draftOrders)) {
          // Set orders if draft orders are successfully fetched
          console.log("draf order details ", draftOrders);

          setOrders(draftOrders);
        } else {
          // Handle the case where fetching draft orders was unsuccessful
          setError(draftOrders.message || "No draft orders found or an error occurred");
        }
      } catch (error) {
        setError("Error fetching draft orders");
      } finally {
        setLoading(false); // Set loading to false after the request is completed
      }
    };

 
    useEffect(() => {
      fetchOrders();
    }, [user.id]);
    
  // Modal for viewing product details
  const handleOpenModal = (order) => {
    setSelectedOrder(order);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };


  const handlePlaceOrder = async (order) => {
    // Display SweetAlert2 confirmation dialog
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to place this order?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, place it!'
    });

    if (result.isConfirmed) {
      try {
        // Call the placeDraftOrder function
        const placeOrderResponse = await placeDraftOrder(order.customerId, order.orderId);

      
        

        if (placeOrderResponse.success) {
          // If the order is successfully placed, show a success message
          Swal.fire('Success!', 'Your order has been placed.', 'success');

          // Optionally, update the order status in the local state
          setOrders(orders.filter(o => o.orderId !== order.orderId)); // Remove placed order from draft
        } else {
          // If the order placement fails, show an error message
          Swal.fire({
            title: 'Error!',
            html: `${placeOrderResponse.message.message} <br><br>Would you like to update the product quantity?`,
            icon: 'error',
            showCancelButton: true,
            confirmButtonText: 'Update Quantity',
            cancelButtonText: 'Cancel'
          }).then((updateResult) => {
            if (updateResult.isConfirmed) {
              setSelectedOrderForQuantityUpdate(order); // Store selected order

              console.log("sleected order ",order)
              setIsQuantityModalOpen(true);
            }
          });
        }
        
      } catch (error) {
        // Handle any unexpected errors
        Swal.fire('Error!', 'An error occurred while placing the order.', 'error');
      }
    }
  };


  const handleUpdateQuantity = async (product) => {
    if (!selectedOrderForQuantityUpdate || !product.productId) {
      Swal.fire("Error!", "Invalid product details.", "error");
      return;
    }
  
    const updatedQuantity = product.updatedQuantity ?? product.productQuantity;
  
    setIsUpdating(true); // Start loading
  
    try {
      const response = await updateProductQuantityOfDraft(
        selectedOrderForQuantityUpdate.customerId,
        product.productId,
        updatedQuantity
      );
  
      if (response.success) {
        Swal.fire("Success!", "Product quantity updated successfully.", "success");
  
        // Update the UI with the new quantity
        setSelectedOrderForQuantityUpdate((prevOrder) => ({
          ...prevOrder,
          orderItems: prevOrder.orderItems.map((item) =>
            item.productId === product.productId
              ? { ...item, productQuantity: updatedQuantity }
              : item
          ),
        }));
        window.location.reload(); // Reloads the page
        // Close the modal after a short delay
        setTimeout(() => {
          setIsQuantityModalOpen(false);
        }, 500);
      } else {
        Swal.fire("Error!", response.message, "error");
      }
    } catch (error) {
      Swal.fire("Error!", "An error occurred while updating quantity.", "error");
    } finally {
      setIsUpdating(false); // Stop loading
    }
  };
  


  const handleDeleteProduct = async (customerId, orderId, productId) => {

    setIsQuantityModalOpen(false); // Close the modal immediately

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to remove this product from the draft order?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
    });
  
    if (result.isConfirmed) {
      setIsDeletingProduct(true);
      try {
        const response = await deleteProductFromDraftOrder(customerId, orderId, productId);
  
        if (response.success) {
          Swal.fire("Deleted!", "The product has been removed from the draft order.", "success");
  
            // **Update the orders state to remove the deleted product immediately**
            window.location.reload(); // Reloads the page
      } else {
        Swal.fire("Error!", response.message, "error");
      }
      } catch (error) {
        Swal.fire("Error!", "An error occurred while deleting the product.", "error");
      }
      finally {
        setIsDeletingProduct(false);
      }
    }
  };
  

  const handleDeleteOrder = async (orderId) => {
    // Display SweetAlert2 confirmation dialog for deletion
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this draft order?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
    });

    if (result.isConfirmed) {
      try {
        const deleteResponse = await deleteDraftOrder(user.id, orderId);
        console.log(orders);
        if (deleteResponse.success) {
          Swal.fire('Deleted!', 'The draft order has been deleted.', 'success');
          setOrders(orders.filter(order => order.orderId !== orderId)); // Remove deleted order from state
        } else {
          Swal.fire('Error!', 'There was an issue deleting the order.', 'error');
        }
      } catch (error) {
        Swal.fire('Error!', 'An error occurred while deleting the order.', 'error');
      }
    }
  };

  if (loading) {
    // Display CircularProgress in the center
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
        <CircularProgress />
      </div>
    );
  }


  // If subscription is expired or pending, show the message
  if (subscription === 'expired' || subscription === 'pending') {
    return <SubscriptionStatus subscription={subscription} />
  }




  return (
    <div>
      <Typography variant="h4" gutterBottom align="center" style={{ marginBottom: '30px' }}>Draft Orders</Typography>
      {orders.length === 0 ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', height: '300px' }}>
          <img src="/images/nodraft.gif" alt="No Draft Orders" style={{ width: '200px', height: 'auto' }} />
          <Typography variant="body1" style={{ marginTop: '20px', color: '#555', fontFamily: 'Poppins, sans-serif' }}>
            No draft orders available
          </Typography>

        </div>
      ) : (
        <Grid container spacing={4}> {/* Increase the spacing value */}
          {orders.map((order) => (
            <Grid item xs={12} sm={6} md={3} key={order.orderId}>
              <Card
                style={{
                  height: '100%',
                  borderRadius: '10px',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                  padding: '15px',
                  marginBottom: '20px', // Adds space between the cards
                }}
              >
                <CardContent style={{ position: 'relative' }}>
                  <Typography variant="h6" style={{ fontWeight: 'bold', marginBottom: '10px', fontFamily: 'Poppins, sans-serif' }}>
                    {/*   Order ID: {order.orderId} */}
                    {/* Delete Icon */}

                    <IconButton
                      onClick={() => handleDeleteOrder(order.orderId)}
                      style={{
                        position: 'absolute',
                        right: '10px',  // Adjust this value to control the space between the icon and text
                        top: '-10px',
                        padding: '5px',
                        color: 'grey',
                      }}
                    >
                      <DeleteIcon />
                    </IconButton>

                  </Typography>

                  {/* Customer with space-between */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <Typography variant="body1" style={{ color: '#555', fontFamily: 'Poppins, sans-serif' }}>
                      Customer:
                    </Typography>
                    <Typography variant="body1" style={{ color: '#555', fontFamily: 'Poppins, sans-serif' }}>
                      {order.customerName}
                    </Typography>
                  </div>

                  {/* Mobile */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <Typography variant="body1" style={{ color: '#555', fontFamily: 'Poppins, sans-serif' }}>
                      Mobile:
                    </Typography>
                    <Typography variant="body1" style={{ color: '#555' }}>
                      {order.mobileNo}
                    </Typography>
                  </div>

                  {/* Total Amount */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <Typography variant="body1" style={{ color: '#555', fontFamily: 'Poppins, sans-serif' }}>
                      Total Amount:
                    </Typography>
                    <Typography variant="body1" style={{ color: '#555', fontFamily: 'Poppins, sans-serif' }}>
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </Typography>
                  </div>

                  {/* GST Rate */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif' }} variant="body2" color="textSecondary">
                      GST Rate:
                    </Typography>
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif' }} variant="body2" color="textSecondary">
                      {order.gstRate}%
                    </Typography>
                  </div>

                  {/* Status Section */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                    <Typography variant="body2" color="textSecondary" style={{ fontWeight: 'bold', fontFamily: 'Poppins, sans-serif' }}>
                      Status:
                    </Typography>
                    <Chip
                      variant="outlined"
                      label={order.status}
                      color={order.status === 'Draft' ? 'success' : order.status === 'Completed' ? 'primary' : 'default'}
                      style={{
                        borderColor: order.status === 'Draft' ? '#4caf50' : order.status === 'Completed' ? '#1976d2' : '',
                      }}
                    />
                  </div>

                  {/* Created */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif' }} variant="body2" color="textSecondary">
                      Created:
                    </Typography>
                    <Typography sx={{ fontFamily: 'Poppins, sans-serif' }} variant="body2" color="textSecondary">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </Typography>
                  </div>


                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                    <IconButton
                      onClick={() => handleOpenModal(order)}
                      style={{ width: '38%', border: '1px solid #1976d2', borderRadius: '10px' }}
                    >
                      <VisibilityIcon color="primary" />
                    </IconButton>
                    <IconButton
                      onClick={() => handlePlaceOrder(order)}
                      color="primary"
                      style={{
                        width: '38%',
                        border: '1px solid #1976d2',
                        borderRadius: '10px',
                        justifyContent: 'center',
                        alignItems: 'center'
                      }}
                    >
                      <img src="/images/online-order_12639866.png" alt="Place Order" style={{ width: '24px', height: '24px' }} />
                    </IconButton>

                  </div>

                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>


      )
      }

<DraftOrderModal open={openModal} handleClose={handleCloseModal} order={selectedOrder} />



<Modal open={isQuantityModalOpen} onClose={() => setIsQuantityModalOpen(false)}>
  <Box
    sx={{
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: 1000,
      bgcolor: "background.paper",
      boxShadow: 24,
      p: 4,
      borderRadius: "10px",
    }}
  >
    <Typography variant="h6" gutterBottom>
      Update Product Quantity
    </Typography>

    {selectedOrderForQuantityUpdate && (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Product Name</TableCell>
              <TableCell>Current Quantity in Draft Order</TableCell>
              <TableCell>Update Quantity of Product</TableCell>
              <TableCell>Actions</TableCell> {/* New column for actions */}
            </TableRow>
          </TableHead>
          <TableBody>
            {selectedOrderForQuantityUpdate?.orderItems?.map((product, index) => (
              <TableRow key={index}>
                <TableCell>{product.productName}</TableCell>
                <TableCell>{product.cartQuantity}</TableCell>
                <TableCell>
                <TextField
                type="number"
                value={product.updatedQuantity ?? product.productQuantity} // ✅ Ensuring controlled input
                onChange={(e) => {
                  let updatedQuantity = parseInt(e.target.value, 10);
                  
                  if (isNaN(updatedQuantity) || updatedQuantity < 0) {
                    updatedQuantity = 0; // Prevent negative values
                  }

                  setSelectedOrderForQuantityUpdate((prevOrder) => {
                    const updatedProducts = prevOrder.orderItems.map((item, i) =>
                      i === index ? { ...item, updatedQuantity } : item
                    );
                    return { ...prevOrder, orderItems: updatedProducts };
                  });
                }}
                size="small"
                style={{ width: "80px" }}
                inputProps={{ min: 0 }} // ✅ Prevents negative input
              />
                </TableCell>
                <TableCell>
                 
                <IconButton onClick={() => handleDeleteProduct(selectedOrderForQuantityUpdate.customerId, selectedOrderForQuantityUpdate.orderId, product.productId)}>
                          {isDeletingProduct ? <CircularProgress size={20} /> : <Delete />}
                        </IconButton>


<Button
  variant="contained"
  color="primary"
  size="small"
  onClick={() => handleUpdateQuantity(product)}
  sx={{ marginLeft: 4, marginBottom: 2 }}
>
{isUpdating ? <CircularProgress size={20} color="inherit" /> : "Update Quantity"}
</Button>

                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    )}
  </Box>
</Modal>




    </div >
  );
};
export default DraftOrder;




