import React from "react";
import { Modal, Box, Paper, Typography, Button } from "@mui/material";

const DraftOrderModal = ({ open, handleClose, order }) => {
  if (!order) return null; // Ensure we don't render if no order is selected

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        <Paper style={{ padding: "20px", borderRadius: "8px" }}>
          <Typography variant="h6" style={{ marginBottom: "20px", fontFamily: "Poppins, sans-serif" }}>
            Order Details
          </Typography>

          {/* Order Details Table */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
            <tbody>
              <tr>
                <td style={tableStyle}>Customer</td>
                <td style={tableStyle}>{order.customerName}</td>
              </tr>
              <tr>
                <td style={tableStyle}>Order ID</td>
                <td style={tableStyle}>{order.orderId}</td>
              </tr>
              <tr>
                <td style={tableStyle}>Total Amount</td>
                <td style={tableStyle}>₹{order.totalAmount.toLocaleString("en-IN")}</td>
              </tr>
              <tr>
                <td style={tableStyle}>Total Amount with GST</td>
                <td style={tableStyle}>₹{order.totalAmountWithGST.toLocaleString("en-IN")}</td>
              </tr>
              <tr>
                <td style={tableStyle}>GST Rate</td>
                <td style={tableStyle}>{order.gstRate}%</td>
              </tr>
            </tbody>
          </table>

          {/* Order Items Table */}
          <Typography variant="h6" style={{ marginBottom: "10px" }}>Order Items:</Typography>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={tableHeaderStyle}>Product Name</th>
                <th style={tableHeaderStyle}>Product No</th>
                <th style={tableHeaderStyle}>Quantity</th>
                <th style={tableHeaderStyle}>Price</th>
                <th style={tableHeaderStyle}>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.orderItems.map((item) => (
                <tr key={item.productId}>
                  <td style={tableStyle}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        style={{ width: "50px", height: "50px", marginRight: "10px", borderRadius: "8px" }}
                      />
                      {item.productName}
                    </div>
                  </td>
                  <td style={tableStyle}>{item.productNo}</td>
                  <td style={tableStyle}>{item.cartQuantity}</td>
                  <td style={tableStyle}>₹{item.salePrice.toLocaleString("en-IN")}</td>
                  <td style={tableStyle}>₹{item.totalPrice.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Close Button */}
          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <Button variant="contained" color="primary" onClick={handleClose}>
              Close
            </Button>
          </div>
        </Paper>
      </Box>
    </Modal>
  );
};

// Styles
const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  bgcolor: "background.paper",
  boxShadow: 24,
  p: 4,
  width: "80%",
  maxHeight: "80vh",
  overflow: "auto",
};

const tableStyle = {
  fontFamily: "Poppins, sans-serif",
  padding: "8px",
  border: "1px solid #ddd",
};

const tableHeaderStyle = {
  ...tableStyle,
  fontWeight: "bold",
};

export default DraftOrderModal;
