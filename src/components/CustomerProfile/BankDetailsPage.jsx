import React, { useState } from 'react';
import { Grid, Typography, Card, IconButton, TextField, Button, CardContent, Avatar, Box, Dialog, DialogActions, DialogContent, DialogTitle, TableContainer, Table, TableBody, TableRow, TableCell } from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { addBankDetails } from '../../Services/Customer';
import { useSelector } from "react-redux";

export default function BankDetailsPage() {
  const [isEditing, setIsEditing] = useState(false);
  const [bankDetails, setBankDetails] = useState({
    name: '',
    upiId: '',
    ifscCode: '',
    accountNo: '',
    bank: '',
    qrCode: null, // This will hold the file or URL of the uploaded QR code
  });
  const [openModal, setOpenModal] = useState(false); // Modal state



  
  // Toggle editing mode
  const toggleEdit = () => {
    setOpenModal(true); // Open the modal when Edit button is clicked
  };

  // Handle input changes for bank details
  const handleBankChange = (e) => {
    const { name, value } = e.target;
    setBankDetails((prevDetails) => ({
      ...prevDetails,
      [name]: value,
    }));
  };

  // Handle QR Code file change
  const handleQrCodeChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      console.log("File selected:", file); // Debugging
      const fileURL = URL.createObjectURL(file);
      setBankDetails((prevDetails) => ({
        ...prevDetails,
        qrCode: fileURL,
      }));
    }
  };
  

   const user = useSelector((state) => state.auth.user); // Get user details from Redux store
        const customerId = user.id
  

  // Handle modal close and save changes
  const handleSave = async () => {
    try {
      // Prepare the bank details object
      const bankDetailsPayload = {
        name: bankDetails.name,
        upiId: bankDetails.upiId,
        ifscCode: bankDetails.ifscCode,
        accountNo: bankDetails.accountNo,
        bank: bankDetails.bank,
      };
  
      // Call the addBankDetails API function and pass the necessary data
      const response = await addBankDetails(customerId, bankDetailsPayload, bankDetails.qrCode ? bankDetails.qrCode : null);

      // Handle response (success or failure)
      if (response.status) {
        console.log("Bank details added/updated successfully:", response.message);
      } else {
        console.log("Error:", response.message);
      }
  
      // Close the modal after saving
      setOpenModal(false);
    } catch (error) {
      console.error("Error saving bank details:", error);
    }
  };
  

  return (
    <Grid container spacing={3} sx={{ padding: 3 }}>
      {/* Left Column - User Profile Card */}
      <Grid item xs={12} md={4}>
        <Card
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            boxShadow: 4,
            borderRadius: 3,
            transition: "all 0.3s ease-in-out",
            "&:hover": {
              boxShadow: 8,
              transform: "scale(1.03)",
            },
            backgroundColor: "#f5f5f5",
            p: 3,
          }}
        >
          <Avatar
            sx={{
              width: 150,
              height: 150,
              mb: 2,
            }}
            src="/images/bankimage.png" // Correct path
            alt="Notes and Terms Image"
          />
        </Card>
      </Grid>

      {/* Right Column - Bank Details */}
      <Grid item xs={12} md={8}>
        {/* Heading Outside the Card */}
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
          Bank Details
        </Typography>

        <Card sx={{
          p: 3,
          boxShadow: 2,
          borderRadius: 2,
          transition: 'all 0.3s ease-in-out',
          '&:hover': { boxShadow: 8 },
          backgroundColor: '#ffffff',
        }}>
         <Box sx={{ mb: 4 }}>
    <Typography variant="h6" sx={{
        fontWeight: 'bold',
        fontSize: '1.75rem',
        fontFamily: 'Poppins, sans-serif',
        mb: 3,
        color: '#00796b'
    }}>
        Bank Details
    </Typography>

    <TableContainer >
        <Table>
            <TableBody>
                {[{ label: 'Name', key: 'name' }, { label: 'UPI ID', key: 'upiId' }, { label: 'IFSC Code', key: 'ifscCode' }, { label: 'Account No.', key: 'accountNo' }, { label: 'Bank', key: 'bank' }]
                    .map(({ label, key }) => (
                        <TableRow key={key}>
                            <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>{label}:</strong></TableCell>
                            <TableCell sx={{ fontWeight: '400', color: '#555' }}>{bankDetails[key] || 'Not Available'}</TableCell>
                        </TableRow>
                    ))}
                
                {/* QR Code Section */}
                <TableRow>
                    <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>QR Code:</strong></TableCell>
                    <TableCell sx={{ fontWeight: '400', color: '#555' }}>
                        {bankDetails.qrCode ? 'Uploaded' : 'Not Available'}
                        {bankDetails.qrCode && (
                            <Box sx={{ marginTop: 2 }}>
                                <img
                                    src={bankDetails.qrCode}
                                    alt="QR Code"
                                    style={{ maxWidth: '200px' }}
                                />
                            </Box>
                        )}
                    </TableCell>
                </TableRow>
            </TableBody>
        </Table>
    </TableContainer>
</Box>


          {/* Edit Button */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            <IconButton onClick={toggleEdit} sx={{
              backgroundColor: '#00796b',
              color: '#fff',
              '&:hover': {
                backgroundColor: '#004d40',
              },
              borderRadius: '50%',
              padding: '10px',
              boxShadow: 2
            }}>
              <EditIcon />
            </IconButton>
          </Box>
        </Card>
      </Grid>

      {/* Modal for Editing Bank Details */}
      <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
        <DialogTitle
          sx={{
            fontWeight: "bold",
            fontSize: "1.75rem",
            textAlign: "center",
            color: "#00796b",
            paddingBottom: "1rem",
            borderBottom: "2px solid #00796b",
          }}
        >
          Edit Bank Details
        </DialogTitle>

        <DialogContent sx={{ marginTop: 2, padding: "2rem", backgroundColor: "#f9f9f9" }}>
          {/* Bank Details Fields */}
          {[{ label: "Name", key: "name" }, { label: "UPI ID", key: "upiId" }, { label: "IFSC Code", key: "ifscCode" }, { label: "Account No.", key: "accountNo" }, { label: "Bank", key: "bank" }]
            .map(({ label, key }) => (
              <TextField
                key={key}
                label={label}
                type="text"
                fullWidth
                variant="outlined"
                name={key}
                value={bankDetails[key] || ""}
                onChange={handleBankChange}
                sx={{
                  mb: 2,
                  borderRadius: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                  "& .MuiInputLabel-root": {
                    color: "#00796b",
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#00796b",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#004d40",
                  },
                }}
              />
            ))}

          {/* QR Code Upload Section */}
          <Typography variant="h6" sx={{ fontWeight: "bold", color: "#00796b", mb: 1 }}>
            Upload QR Code
          </Typography>
          <label
            htmlFor="qr-code-upload"
            style={{
              border: "2px solid #00796b",
              borderRadius: "10px",
              padding: "30px",
              cursor: "pointer",
              display: "block",
              width: "100%",
              textAlign: "center",
              backgroundColor: "#f1f1f1",
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => (e.target.style.backgroundColor = "#e0f2f1")}
            onMouseOut={(e) => (e.target.style.backgroundColor = "#f1f1f1")}
          >
            <Typography variant="body1" sx={{ color: "#00796b", fontWeight: "bold" }}>
              Click to Upload QR Code
            </Typography>
            <input
              type="file"
              accept="image/*"
              id="qr-code-upload"
              onChange={handleQrCodeChange}
              style={{ display: "none" }}
            />
          </label>

          {bankDetails.qrCode && (
            <img
              src={bankDetails.qrCode}
              alt="QR Code Preview"
              style={{ maxWidth: '200px', marginTop: '10px' }}
            />
          )}
        </DialogContent>

        {/* Action Buttons */}
        <DialogActions sx={{ justifyContent: "center", padding: "1.5rem" }}>
          <Button
            onClick={() => setOpenModal(false)}
            color="secondary"
            variant="outlined"
            sx={{
              fontWeight: "bold",
              padding: "0.8rem 2rem",
              borderRadius: "25px",
              borderColor: "#00796b",
              "&:hover": {
                borderColor: "#004d40",
                backgroundColor: "#f5f5f5",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            color="primary"
            variant="contained"
            sx={{
              fontWeight: "bold",
              padding: "0.8rem 2rem",
              borderRadius: "25px",
              backgroundColor: "#00796b",
              "&:hover": {
                backgroundColor: "#004d40",
              },
            }}
          >
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}