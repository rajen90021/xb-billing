import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    IconButton,
    Chip,
    Typography,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Grid,
    CircularProgress,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useSelector } from "react-redux";
import { placedOrderOfCustomer } from "../../Services/Order.Service";
import { showErrorToast } from "../../helper/toast";
import { saveOrderAsDraft } from "../../Services/draftOrder.service";
import Swal from "sweetalert2";

const gstOptions = [3, 5, 12, 18, 28];

const BillingModal = ({ open, onClose, onConfirm, invoiceNumber }) => {
    const [billingName, setBillingName] = useState("");
    const [customerMobile, setCustomerMobile] = useState("");
    const [customerEmail, setCustomerEmail] = useState("");
    const [invoiceNumberState, setInvoiceNumber] = useState(invoiceNumber || ""); // Initialize with passed invoiceNumber
    const [customerAddress, setCustomerAddress] = useState(""); // Single address field
    const [gstRate, setGstRate] = useState(null);
    const [status, setStatus] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("");
    const [isLoading, setIsLoading] = useState(false); // Loading state for button
    const[draftLoading,setdraftLoading]= useState(false);
    const user = useSelector((state) => state.auth.user); // Get user details from Redux store

    const handleConfirm = async () => {
        // Validate if required fields are filled
        if (
            !billingName ||
            !customerMobile ||
            !status ||
            (invoiceNumber === false && !invoiceNumberState) || // Validate only if invoiceNumber is not passed
            !customerAddress ||
            !paymentMethod
        ) {
            showErrorToast("Please fill in all required fields.");
            return;
        }
        // Set loading to true when submission starts
        setIsLoading(true);
        // Prepare form data
        const formData = {
            billingName,
            customerMobile,
            customerEmail,
            gstRate,
            status,
            paymentMethod,
            invoiceNumber: invoiceNumberState,
            customerAddress, // Pass the full address
            companyEmail: user.email, // User details from Redux
            companyGstNo: user.gstNo,
            companyLogoImage: user.logoImage,
            companyOrganisationName: user.organisationsName,
            companyPinCode: user.pincode,
            companyAddress: user.address,
            companyMobile: user.mobile,
        };

        // Call placedOrderOfCustomer with userId and formData
        const response = await placedOrderOfCustomer(user.id, formData);
        // Set loading to false after receiving the response
        setIsLoading(false);
        if (response.success) {
            // Pass the success response to the parent
            onConfirm({
                success: true,
                orderId: response.orderId,
                invoiceNumber: response.invoiceNumber,
                orderData: response.orderData,
                invoiceUrl: response.invoiceUrl,
            });
             // Show SweetAlert after successful order placement
        Swal.fire('Order Placed', 'Your order has been successfully placed.', 'success')
        .then(() => {
            // This will be triggered after the alert is closed (when user clicks 'OK')
            window.location.reload();  // Reload the page
        });

        } else {
            // Handle failure
            alert("Failed to place the order: " + response.message);
        }
    };



    const handleSaveAsDraft = async () => {
        // Similar to handleConfirm, but for saving as draft
        if (
            !billingName ||
            !customerMobile ||
            !status ||
            (invoiceNumber === false && !invoiceNumberState) || // Validate only if invoiceNumber is not passed
            !customerAddress ||
            !paymentMethod
        ) {
            showErrorToast("Please fill in all required fields.");
            return;
        }

        setdraftLoading(true);
        const formData = {
            billingName,
            customerMobile,
            customerEmail,
            gstRate,
            status: "Draft", // Set status as Draft
            paymentMethod,
            invoiceNumber: invoiceNumberState,
            customerAddress,
            companyEmail: user.email,
            companyGstNo: user.gstNo,
            companyLogoImage: user.logoImage,
            companyOrganisationName: user.organisationsName,
            companyPinCode: user.pincode,
            companyAddress: user.address,
            companyMobile: user.mobile,
        };

        const response = await saveOrderAsDraft(user.id, formData); // Call the saveOrderAsDraft service function
        setdraftLoading(false);
        if (response.success) {
            onConfirm({
                success: true,
                orderId: response.orderId,
                invoiceNumber: response.invoiceNumber,
                orderData: response.orderData,
                invoiceUrl: response.invoiceUrl,
            });

            Swal.fire('Draft Saved', 'Your order has been saved as a draft.', 'info')
            .then(() => {
                window.location.reload();
                // This will be triggered after the alert is closed (when user clicks 'OK')
                onClose();  // Close the modal after saving as draft
            });
        } else {
            alert("Failed to save the draft: " + response.message);
        } 
    };
    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle
                sx={{
                    backgroundColor: "#4caf50",
                    color: "white",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                }}
            >
                <Typography
                    variant="h6"
                    component="span"
                    sx={{ fontFamily: "Poppins, sans-serif" }}
                >
                    Billing Information
                </Typography>
                <IconButton onClick={onClose} sx={{ color: "white" }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent
                sx={{
                    padding: "10px",
                    backgroundColor: "#f9f9f9",
                    fontFamily: "Poppins, sans-serif",
                    marginBottom: 5,
                }}
            >
                <Grid container spacing={2}>
                    <Grid item xs={6}>
                        <TextField
                            label="Billing Name"
                            value={billingName}
                            onChange={(e) => setBillingName(e.target.value)}
                            fullWidth
                            required
                            sx={{ marginBottom: "20px", marginTop: "10px" }}
                        />
                    </Grid>
                    <Grid item xs={6}>
                        <TextField
                            label="Customer Mobile"
                            value={customerMobile}
                            onChange={(e) => {
                                // Ensure only numbers are entered
                                const value = e.target.value;
                                if (/^\d*$/.test(value)) {
                                    setCustomerMobile(value); // Update state only if the input is numeric
                                }
                            }}
                            fullWidth
                            required
                            sx={{ marginBottom: "20px", marginTop: "10px" }}
                            inputProps={{
                                maxLength: 10, // Optional: Limit to 10 digits for mobile number
                            }}
                            type="tel" // Ensure the input type is for phone numbers
                        />
                    </Grid>

                    <Grid item xs={12}>
                        <TextField
                            label="Customer Email"
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            fullWidth
                            sx={{ marginBottom: "20px" }}
                        />
                    </Grid>

                    {/* Conditionally render Invoice Number field */}
                    {invoiceNumber === false && (
                        <Grid item xs={12}>
                            {/* Only show this message if invoiceNumberState is empty */}
                            {!invoiceNumberState && (
                                <Typography color="error" sx={{ marginBottom: "10px" }}>
                                    Please enter a new Invoice Number. The bill will be generated with the same invoice number. If you generate again, it will increment like this: ABC123 - ABC124
                                </Typography>
                            )}

                            <TextField
                                label="Invoice Number"
                                value={invoiceNumberState}
                                onChange={(e) => setInvoiceNumber(e.target.value)}
                                fullWidth
                                required
                                sx={{ marginBottom: "20px" }}
                            />
                        </Grid>
                    )}
                </Grid>

                <Grid container spacing={2} sx={{ marginBottom: "20px" }}>
                    <Grid item xs={12}>
                        <TextField
                            label="Customer Address"
                            value={customerAddress}
                            onChange={(e) => setCustomerAddress(e.target.value)}
                            fullWidth
                            required
                        />
                    </Grid>
                </Grid>

                <Typography
                    component="span"
                    sx={{
                        fontWeight: "bold",
                        marginBottom: "10px",
                        fontFamily: "Poppins, sans-serif",
                    }}
                >
                    Select GST Rate
                </Typography>
                <div
                    style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "10px",
                        marginBottom: "20px",
                    }}
                >
                    {gstOptions.map((rate) => (
                        <Chip
                            key={rate}
                            label={`${rate}%`}
                            onClick={() => setGstRate(rate)}
                            color={gstRate === rate ? "primary" : "default"}
                            sx={{ cursor: "pointer" }}
                        />
                    ))}
                </div>

                <FormControl fullWidth required>
                    <InputLabel>Status</InputLabel>
                    <Select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        label="Status"
                        sx={{ marginBottom: "20px" }}
                    >
                        <MenuItem value="Draft">Draft</MenuItem>
                        <MenuItem value="Placed">Placed</MenuItem>
                     

                    </Select>
                </FormControl>

                <FormControl fullWidth required>
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        label="Payment Method"
                        sx={{ marginBottom: "20px" }}
                    >
                        <MenuItem value="Online">Online</MenuItem>
                        <MenuItem value="Cash">Cash</MenuItem>
                        <MenuItem value="CreditCard">Credit Card</MenuItem>
                        <MenuItem value="CreditCard">Not Paid</MenuItem>
                    </Select>
                </FormControl>
            </DialogContent>

            <DialogActions sx={{ backgroundColor: "#f1f1f1", padding: "10px 20px" }}>
                <Button
                    onClick={handleSaveAsDraft}
                    variant="outlined"
                    color="primary"
                    sx={{
                        fontFamily: "Poppins, sans-serif",
                        backgroundColor: "white",
                        "&:hover": { backgroundColor: "#e65100" },
                    }}
                    disabled={draftLoading || status === "Placed"} 
                >
                    {draftLoading ? (
                        <CircularProgress size={24} sx={{ color: "white" }} />
                    ) : (
                        "Save as Draft"
                    )}
                </Button>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    color="secondary"
                    sx={{ fontFamily: "Poppins, sans-serif" }}
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleConfirm}
                    variant="contained"
                    color="primary"
                    sx={{
                        fontFamily: "Poppins, sans-serif",
                        backgroundColor: "#4caf50",
                        "&:hover": { backgroundColor: "#388e3c" },
                    }}
                    disabled={isLoading || status === "Draft"} // Disable button when loading
                >
                    {isLoading ? (
                        <CircularProgress size={24} sx={{ color: "white" }} />
                    ) : (
                        "Confirm"
                    )}
                </Button>
            </DialogActions>
        </Dialog>

    );
};

export default BillingModal;
