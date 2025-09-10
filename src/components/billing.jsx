import React, { useEffect, useState } from "react";
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Paper,
  Chip,
  TextField,
  Typography,
  TablePagination,
  IconButton,
  useMediaQuery,
  useTheme,
  Button,
  Modal,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  RadioGroup,
  Radio,
  FormControlLabel,
  CircularProgress,

} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { format } from "date-fns";
import { getAllOrdersOfCustomer, updateOrder } from "../Services/Order.Service";
import { getSubscriptionBasedOnCustomerId } from "../Services/admin.service";
import SubscriptionStatus from "../helper/SubscriptionMessage";
import PrintIcon from "@mui/icons-material/Print"

const Billing = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: "createdAt", direction: "desc" });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);
  const [isLoading, setIsLoading] = useState(false);  // Loading state
  const [loading, setLoading] = useState(false); // Unified Loading State

  const [rows, setRows] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const user = useSelector((state) => state.auth.user);


  const customerId = user.id;
  const [subscription, setSubscription] = useState('');
  useEffect(() => {
    const fetchSubscription = async () => {
      setLoading(true);
      try {
        const fetchedSubscription = await getSubscriptionBasedOnCustomerId(customerId);
        setSubscription(fetchedSubscription.data.status);
      } catch (error) {
        console.error("Error fetching subscription:", error);
      } finally {
        setLoading(false);
      }
    };
    if (customerId) {
      fetchSubscription();
    }
  }, [customerId]);
  useEffect(() => {
    const customerId = user.id;
    const fetchOrders = async () => {
      const result = await getAllOrdersOfCustomer(customerId);
      console.log("Fetched Orders:", result.orders);

      if (result.success) {
        result.orders.forEach(order => {
          console.log("Order ID:", order.orderId, "Created At:", order.createdAt);
        });
        setRows(result.orders || []);
      } else {
        // toast.error(result.message || "Failed to fetch orders");
      }
    };

    fetchOrders();
  }, [user.id]);

  const filteredRows = Array.isArray(rows) ? rows.filter((row) =>
    row.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) || ""
  ) : [];

  const sortedRows = filteredRows.sort((a, b) => {
    const isAscending = sortConfig.direction === "asc";
    const aDate = new Date(a.createdAt._seconds * 1000 + a.createdAt._nanoseconds / 1000000);
    const bDate = new Date(b.createdAt._seconds * 1000 + b.createdAt._nanoseconds / 1000000);

    if (isAscending) {
      return aDate - bDate;
    } else {
      return bDate - aDate;
    }
  });

  const paginatedRows = sortedRows.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const getPaymentChipColor = (method) => {
    switch (method) {
      case "Cash":
      case "Online":
        return "success";
      default:
        return "info";
    }
  };

  const getStatusChipColor = (status) => {
    switch (status) {
      case "Completed":
        return "success";
      case "Pending":
        return "error";
      default:
        return "default";
    }
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key) {
      direction = sortConfig.direction === "asc" ? "desc" : "asc";
    }
    setSortConfig({ key, direction });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const handleOpenModal = (order) => {
    setSelectedOrder(order);
    setStatus(order.status);
    setPaymentMethod(order.paymentMethod);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  const handleUpdateOrder = async () => {
    setIsLoading(true);
    const updateData = {
      status,
      paymentMethod,
    };
    const updateresult = await updateOrder(user.id, selectedOrder.orderId, updateData);
    setIsLoading(false);  // End loading
    if (updateresult.success) {
      console.log(updateresult.updatedFields);
      toast.success("Order updated successfully");
      handleCloseModal();
      // Re-fetch orders after update
      const customerId = user.id;
      const result = await getAllOrdersOfCustomer(customerId);
      if (result.success) {
        setRows(result.orders || []);
      } else {
        toast.error(result.message || "Failed to fetch orders");
      }
    } else {
      toast.error(result.message || "Failed to update order");
    }
  };

  // If subscription is expired or pending, show the message
  if (subscription === 'expired' || subscription === 'pending') {
    return <SubscriptionStatus subscription={subscription} />
  }


  return loading ? (
    // Show CircularProgress when loading
    <Box display="flex" justifyContent="center" alignItems="center" height="80vh">
      <CircularProgress />
    </Box>
  ) : (
    <>
      <Box display="flex" flexDirection={isMobile ? "column" : "row"} justifyContent="space-between" alignItems="center" sx={{ padding: 1 }}>
        <Typography variant="h4" sx={{ fontFamily: "Poppins, sans-serif", fontWeight: "bold", marginBottom: isMobile ? 2 : 0 }}>
          Billing
        </Typography>
        <TextField
          label="Search by CustomerName"
          variant="outlined"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ "& .MuiInputBase-root": { height: "35px" }, marginRight: isMobile ? 0 : 2, width: isMobile ? "100%" : "auto" }}
          InputLabelProps={{
            shrink: true,
            sx: { display: "flex", alignItems: "center" },
          }}
        />
      </Box>

      <TableContainer component={Paper} sx={{ maxWidth: "100%", margin: "20px auto", height: "500px", overflow: "auto", marginTop: 1 }}>
        <Table sx={{ width: "100%" }}>
          <TableHead sx={{ position: "sticky", top: 0, backgroundColor: "#fff", zIndex: 1 }}>
            <TableRow>
              <TableCell sx={{ fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>Order ID</TableCell>
              <TableCell sx={{ fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>Customer Name</TableCell>
              <TableCell sx={{ fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>Invoice Number</TableCell>
              <TableCell sx={{ fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>Total Amount</TableCell>
              <TableCell onClick={() => handleSort("createdAt")} sx={{ cursor: "pointer", fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>
                Bill Generated Date
                <span style={{ marginLeft: "8px", display: "inline-flex", alignItems: "center" }}>
                  <ArrowUpwardIcon sx={{ opacity: sortConfig.key === "createdAt" && sortConfig.direction === "asc" ? 1 : 0.5, fontSize: '16px' }} />
                  <ArrowDownwardIcon sx={{ marginLeft: "1px", opacity: sortConfig.key === "createdAt" && sortConfig.direction === "desc" ? 1 : 0.5, fontSize: '16px' }} />
                </span>
              </TableCell>
              <TableCell onClick={() => handleSort("status")} sx={{ cursor: "pointer", fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>
                Status
                <span style={{ marginLeft: "8px", alignItems: "center" }}>
                  <ArrowUpwardIcon sx={{ opacity: sortConfig.key === "status" && sortConfig.direction === "asc" ? 1 : 0.5, fontSize: '16px' }} />
                  <ArrowDownwardIcon sx={{ opacity: sortConfig.key === "status" && sortConfig.direction === "desc" ? 1 : 0.5, fontSize: '16px' }} />
                </span>
              </TableCell>
              <TableCell onClick={() => handleSort("paymentMethod")} sx={{ cursor: "pointer", fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>
                Payment Method
                <span style={{ marginLeft: "5px", display: "inline-block", lineHeight: "24px" }}>
                  <ArrowUpwardIcon sx={{ opacity: sortConfig.key === "paymentMethod" && sortConfig.direction === "asc" ? 1 : 0.5, fontSize: '16px' }} />
                  <ArrowDownwardIcon sx={{ opacity: sortConfig.key === "paymentMethod" && sortConfig.direction === "desc" ? 1 : 0.5, fontSize: '16px' }} />
                </span>
              </TableCell>
              <TableCell sx={{ fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>Bill</TableCell>
              <TableCell sx={{ fontSize: "18px", fontFamily: "Poppins, sans-serif", fontWeight: "bold" }}>Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedRows.length > 0 ? (
              paginatedRows.map((row, index) => (
                <TableRow key={row.orderId}>

                  <TableCell sx={{ padding: "16px", fontFamily: "Poppins, sans-serif" }}>
                    {page * rowsPerPage + index + 1}
                  </TableCell>
                  <TableCell sx={{ padding: "16px", fontFamily: "Poppins, sans-serif" }}>{row.customerName}</TableCell>
                  <TableCell sx={{ padding: "16px", fontFamily: "Poppins, sans-serif" }}>{row.invoiceNumber || "N/A"}</TableCell>
                  <TableCell sx={{ padding: "16px", fontFamily: "Poppins, sans-serif" }}>{row.totalAmount}</TableCell>
                  <TableCell sx={{ padding: "16px", fontFamily: "Poppins, sans-serif" }}>
                    {row.createdAt
                      ? format(new Date(row.createdAt), 'dd/MM/yyyy hh:mm a')  // Directly use new Date() to parse the string
                      : 'Date Not Available'}
                  </TableCell>



                  <TableCell sx={{ padding: "16px" }}>
                    <Chip label={row.status} color={getStatusChipColor(row.status)} variant="outlined" sx={{ fontFamily: "Poppins, sans-serif" }} />
                  </TableCell>
                  <TableCell sx={{ padding: "16px" }}>
                    <Chip label={row.paymentMethod} color={getPaymentChipColor(row.paymentMethod)} variant="outlined" sx={{ fontFamily: "Poppins, sans-serif" }} />
                  </TableCell>

                  <TableCell sx={{ padding: "16px" }}>
                    {row.pdfUrl ? (
                      <IconButton onClick={() => window.open(row.pdfUrl, '_blank')}>
                        <PrintIcon sx={{ fontSize: '1.2rem' }} />
                      </IconButton>

                    ) : (
                      'No Bill Available'
                    )}

                  </TableCell>
                  <TableCell sx={{ padding: "16px" }}>
                    <IconButton onClick={() => handleOpenModal(row)}>
                      <EditIcon sx={{ color: "green" }} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} sx={{ textAlign: "center", padding: "16px", fontFamily: "Poppins, sans-serif" }}>
                  <Typography variant="h6">No records found.</Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Modal for updating order */}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box
          sx={{
            width: { xs: '90%', sm: '400px' },
            margin: 'auto',
            marginTop: '15%',
            padding: 4,
            backgroundColor: 'white',
            borderRadius: 3,
            boxShadow: 24,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transition: 'all 0.3s ease',
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '1.2rem', marginBottom: 2 }}>
            Update Order
          </Typography>

          {/* Status Dropdown */}
          <FormControl fullWidth sx={{ marginBottom: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} label="Status">

              {/* <MenuItem value="Draft">Draft</MenuItem> */}
              <MenuItem value="Placed">Placed</MenuItem>
            </Select>
          </FormControl>

          {/* Payment Status Radio Buttons */}
          <FormControl component="fieldset" fullWidth sx={{ marginBottom: 2 }}>
            <RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <FormControlLabel value="Cash" control={<Radio />} label="Cash" />
              <FormControlLabel value="Online" control={<Radio />} label="Online" />
              <FormControlLabel value="CreditCard" control={<Radio />} label="Credit Card" />
            </RadioGroup>
          </FormControl>

          {/* Update Button */}
          <Box sx={{ width: '100%' }}>
            <Button
              onClick={handleUpdateOrder}
              fullWidth
              variant="contained"
              color="primary"
              sx={{
                padding: 1.5,
                fontSize: '1rem',
                fontWeight: 'bold',
                position: 'relative', // To position the CircularProgress inside the button
                '&:hover': {
                  backgroundColor: theme.palette.primary.dark,
                },
              }}
              disabled={isLoading}  // Disable button during loading
            >
              {/* Button Text */}
              {!isLoading ? 'Update' : null}

              {/* Loading Spinner inside the button */}
              {isLoading && (
                <CircularProgress
                  size={24}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    marginTop: '-12px', // To center the spinner vertically
                    marginLeft: '-12px', // To center the spinner horizontally
                  }}
                />
              )}
            </Button>
          </Box>

        </Box>
      </Modal>

      {/* Pagination */}
      <TablePagination
        labelRowsPerPage="Records per page"
        rowsPerPageOptions={[6, 20, 50, 100, 200]}
        component="div"
        count={filteredRows.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{ marginRight: isMobile ? 0 : "2px" }}
      />
    </>
  );
};

export default Billing;