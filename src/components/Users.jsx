import React, { useState, useEffect } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Typography,
  Button,
  Chip,
  TablePagination,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import { getAllCustomer, getSubscriptionBasedOnCustomerId, updateSubscriptionStatus,  } from '../Services/admin.service';
import { showErrorToast, showSuccessToast } from '../helper/toast';

export default function Users() {
  const [customers, setCustomers] = useState([]);
  const [openEditModal, setOpenEditModal] = useState(false); // for edit modal
  const [openViewModal, setOpenViewModal] = useState(false); // for view modal
  const [currentUser, setCurrentUser] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState(''); // For status updates
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditing, setIsEditing] = useState(false); // Toggle between edit and view
  const [loading, setLoading] = useState(false); // Add loading state

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const customerData = await getAllCustomer();

        const customersWithSubscription = await Promise.all(
          customerData.map(async (customer) => {
            const subscription = await getSubscriptionBasedOnCustomerId(customer.id);
            return { ...customer, subscription };
          })
        );

        setCustomers(customersWithSubscription);
      } catch (error) {
        console.error('Error fetching customers:', error);
      }
    };

    fetchCustomers();
  }, []);

  const convertTimestampToDate = (seconds, nanoseconds) => {
    const date = new Date(seconds * 1000);
    return date.toLocaleDateString();
  };

  const handleEditClick = (user) => {
    setCurrentUser(user);
    setStatusUpdate(user.subscription?.data?.status || '');
    setIsEditing(true);
    setOpenEditModal(true);
  };

  const handleViewClick = (user) => {
    setCurrentUser(user);
    setIsEditing(false);
    setOpenViewModal(true);
  };

  const handleCloseEditModal = () => setOpenEditModal(false); // Close Edit Modal
  const handleCloseViewModal = () => setOpenViewModal(false); // Close View Modal

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getStatusChip = (status) => {
    let label = '';
    let color = '';
    let variant = 'outlined';

    switch (status) {
      case 'active':
        label = 'Active';
        color = 'success';
        break;
      case 'expired':
        label = 'Expired';
        color = 'error';
        break;
      case 'pending':
        label = 'Pending';
        color = 'warning';
        break;
      default:
        label = 'Unknown';
        color = 'default';
    }

    return <Chip label={label} color={color} variant={variant} />;
  };

  const filteredCustomers = customers.filter((customer) =>
    `${customer.firstName} ${customer.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleStatusChange = (event) => {
    setStatusUpdate(event.target.value);
  };

  const handleSaveChanges = async () => {
    const subscriptionId = currentUser?.subscriptionId || 'No subscription ID available';
    console.log('Subscription ID:', subscriptionId);
    console.log('Updated Status:', statusUpdate);
    setLoading(true); // Start loading indicator
    

    try {
      const result = await updateSubscriptionStatus(subscriptionId, statusUpdate);
      console.log(result.message); // Should print: Subscription status updated successfully
      const updatedCustomers = customers.map((customer) =>
        customer.id === currentUser.id
          ? { ...customer, subscription: { ...customer.subscription, data: { ...customer.subscription.data, status: statusUpdate } } }
          : customer
      );
      setCustomers(updatedCustomers);
      showSuccessToast("success")
    } catch (error) {
      showErrorToast("fail to update try again later ")
      console.error("Error:", error.message);
    }finally{
      setLoading(false); // Stop loading indicator
    }
    // Optionally, perform API call to save the changes here
    handleCloseEditModal(); // Close the modal after saving
  };



  return (

    <>


    
      <Paper style={{ height: '82vh', width: '100%', display: 'flex', flexDirection: 'column', overflowX: 'hidden' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" style={{ color: 'black' }}>
          <Box display="flex" alignItems="center">
            <h2 style={{ margin: 0, fontFamily: "'Poppins', sans-serif" }}>VENDOR DETAILS</h2>
          </Box>
          <Box>
            <TextField
              label="Search Vendor"
              variant="outlined"
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Box>
        </Box>

        <TableContainer style={{ marginTop: 20, width: '100%', overflowX: 'auto' }}>
          <Table>
            <TableHead>
              <TableRow style={{ backgroundColor: 'grey', color: 'white' }}>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>sNo</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>First Name</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Last Name</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Organisation Name</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Email</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Phone</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Start Date</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>End Date</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Subscription Plan</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Price</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Status</TableCell>
                <TableCell style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 'bold' }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredCustomers.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((user, index) => (
                <TableRow key={user.id}>
                  <TableCell>{index + 1 + page * rowsPerPage}</TableCell>
                  <TableCell>{user.firstName}</TableCell>
                  <TableCell>{user.lastName}</TableCell>
                  <TableCell>{user.organisationsName}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.mobile}</TableCell>
                  <TableCell>
                    {user.subscription?.data?.startDate
                      ? convertTimestampToDate(user.subscription.data.startDate._seconds)
                      : 'N/A'}
                  </TableCell>
                  <TableCell>
                    {user.subscription?.data?.endDate
                      ? convertTimestampToDate(user.subscription.data.endDate._seconds)
                      : 'N/A'}
                  </TableCell>
                  <TableCell>{user.subscription?.data?.plan}</TableCell>
                  <TableCell>{user.subscription?.data?.price}</TableCell>
                  <TableCell>{getStatusChip(user.subscription?.data?.status)}</TableCell>
                  <TableCell>
                    <IconButton color="success" onClick={() => handleEditClick(user)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton color="error" onClick={() => handleViewClick(user)}>
                      <RemoveRedEyeIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <TablePagination
        rowsPerPageOptions={[5, 10, 25]}
        component="div"
        count={filteredCustomers.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />

      {/* Edit Vendor Details Modal */}
      <Dialog
  open={openEditModal}
  onClose={handleCloseEditModal}
  maxWidth="sm"
  fullWidth
  PaperProps={{
    style: {
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0px 6px 15px rgba(0, 0, 0, 0.2)',
    },
  }}
>
  <DialogTitle
    style={{
      backgroundColor: '#2196f3',
      color: 'white',
      textAlign: 'center',
      padding: '16px',
      fontFamily: "'Poppins', sans-serif",
      fontWeight: '600',
      fontSize: '1.5rem',
      borderTopLeftRadius: '12px',
      borderTopRightRadius: '12px',
    }}
  >
    Update Vendor Status
  </DialogTitle>

  <DialogContent>
    {currentUser && (
      <Box
        style={{
          padding: '16px',
          backgroundColor: '#f9f9f9',
          borderRadius: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
        }}
      >
        <div
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontSize: '1rem',
            color: '#333',
            textAlign: 'center',
            marginBottom: '10px',
          }}
        >
          Please select a status to update the vendor's account. 
          <br />
          <strong>Active:</strong> Vendor will be activated immediately.
          <br />
          <strong>Pending:</strong> Vendor will remain in a pending state.
        </div>

        <FormControl
          fullWidth
          variant="outlined"
          margin="normal"
          style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
          }}
        >
          <InputLabel style={{ fontFamily: "'Poppins', sans-serif", fontWeight: '500' }}>
            Status
          </InputLabel>
          <Select
            label="Status"
            value={statusUpdate}
            onChange={handleStatusChange}
            style={{ fontFamily: "'Poppins', sans-serif" }}
          >
            <MenuItem value="active" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Active
            </MenuItem>
            <MenuItem value="pending" style={{ fontFamily: "'Poppins', sans-serif" }}>
              Pending
            </MenuItem>
          </Select>
        </FormControl>

        <Button
          onClick={handleSaveChanges}
          variant="contained"
          style={{
            backgroundColor: '#4caf50',
            color: 'white',
            padding: '10px 16px',
            borderRadius: '8px',
            fontWeight: 'bold',
            fontSize: '1rem',
            textTransform: 'none',
            fontFamily: "'Poppins', sans-serif",
            boxShadow: '0 6px 10px rgba(0, 0, 0, 0.15)',
            transition: 'background-color 0.3s, transform 0.3s',
          }}
          onMouseOver={(e) => (e.target.style.backgroundColor = '#45a049')}
          onMouseOut={(e) => (e.target.style.backgroundColor = '#4caf50')}
          onMouseDown={(e) => (e.target.style.transform = 'scale(0.98)')}
          onMouseUp={(e) => (e.target.style.transform = 'scale(1)')}
        >
           {loading ? <CircularProgress size={24} style={{ color: 'white' }} /> : 'Save Changes'}

        </Button>

        <div
          style={{
            fontFamily: "'Poppins', sans-serif",
            fontSize: '0.9rem',
            color: '#666',
            textAlign: 'center',
            marginTop: '10px',
          }}
        >
          <em>Note:</em> Changes to the status will take effect immediately.
        </div>
      </Box>
    )}
  </DialogContent>
</Dialog>



      {/* View Vendor Details Modal */}
      <Dialog open={openViewModal} onClose={handleCloseViewModal} maxWidth="md" fullWidth>
      <DialogTitle
          style={{
            backgroundColor: '#2196f3',
            color: 'white',
            textAlign: 'center',
            padding: '16px',
            borderTopLeftRadius: '8px',
            borderTopRightRadius: '8px',
            fontSize: '1.5rem',
            fontFamily: 'Poppins, sans-serif',
          }}
        >
          Vendor Details
        </DialogTitle>
        <DialogContent>
          {currentUser && (
            <Box
              style={{
                padding: '24px',
                backgroundColor: '#f4f6f8',
                borderRadius: '8px',
                boxShadow: '0 6px 15px rgba(0, 0, 0, 0.1)',
                textAlign: 'left',
                fontFamily: 'Arial, sans-serif',
              }}
            >
              {/* Logo Image */}
              {currentUser.logoImage && (
                <div style={{ marginBottom: '20px', display: 'flex', justifyContent: 'center' }}>
                  <img
                    src={currentUser.logoImage}
                    alt="Logo"
                    style={{
                      maxWidth: '180px',
                      maxHeight: '180px',
                      objectFit: 'contain',
                      borderRadius: '10px',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      transition: 'transform 0.3s ease-in-out',
                    }}
                    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                  />
                </div>
              )}

              {/* Vendor Details */}
              <Box style={{ marginBottom: '16px' }}>
                <Typography variant="h6" style={{ fontFamily: 'Poppins, sans-serif', fontWeight: '600', marginBottom: '8px' }}>
                  <strong>GST No:</strong> {currentUser.gstNo}
                </Typography>
                <Typography variant="body1" style={{ fontFamily: 'Poppins, sans-serif', marginBottom: '8px' }}>
                  <strong>Address:</strong> {currentUser.address}
                </Typography>
                <Typography variant="body1" style={{ fontFamily: 'Poppins, sans-serif', marginBottom: '8px' }}>
                  <strong>Pincode:</strong> {currentUser.pincode}
                </Typography>
                <Typography variant="body1" style={{ fontFamily: 'Poppins, sans-serif', marginBottom: '8px' }}>
                  <strong>Account Created On:</strong> {convertTimestampToDate(currentUser.createdAt._seconds, currentUser.createdAt._nanoseconds)}
                </Typography>
              </Box>

              {/* Close Button */}
              <Box style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                 onClick={handleCloseViewModal}
                  style={{
                    backgroundColor: '#2196f3',
                    color: '#fff',
                    padding: '10px 20px',
                    borderRadius: '4px',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    textTransform: 'none',
                    boxShadow: '0 6px 10px rgba(0, 0, 0, 0.15)',
                    cursor: 'pointer',
                    fontFamily: 'Poppins, sans-serif',
                    transition: 'background-color 0.3s, transform 0.3s',
                  }}
                  onMouseOver={(e) => e.target.style.backgroundColor = '#1976d2'}
                  onMouseOut={(e) => e.target.style.backgroundColor = '#2196f3'}
                  onMouseDown={(e) => e.target.style.transform = 'scale(0.98)'}
                  onMouseUp={(e) => e.target.style.transform = 'scale(1)'}
                >
                  Close
                </Button>
              </Box>
            </Box>
          )}

        </DialogContent>
      </Dialog>
    </>
  );
}
