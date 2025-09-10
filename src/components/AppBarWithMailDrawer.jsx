import React, { useState, useEffect } from "react";
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Avatar,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import { checkExpiringSubscriptions } from "../Services/admin.service";
import { useNavigate } from "react-router-dom"; // Import useNavigate for navigation
import { useSelector } from "react-redux";
import { InboxOutlined } from "@mui/icons-material"; // For no messages icon
import InboxIcon from "@mui/icons-material/Inbox"; // Import the Inbox icon from Material-UI

const MailDrawer = ({ open, onClose }) => {
  const [expiringSubscriptions, setExpiringSubscriptions] = useState([]);
  const [infoMessage, setInfoMessage] = useState("");
  const navigate = useNavigate(); // Initialize the navigation hook
  const user = useSelector((state) => state.auth.user); // Get user details from Redux store
  const loggedin = useSelector((state) => state.auth.isLoggedIn);  
  const role = user?.role;  // Assuming user has a 'role' field

  useEffect(() => {
    const fetchExpiringSubscriptions = async () => {
      try {
        const response = await checkExpiringSubscriptions();
        const { message, subscriptions } = response;

        setInfoMessage(message);
        setExpiringSubscriptions(subscriptions || []);
      } catch (error) {
        console.error("Failed to fetch expiring subscriptions:", error);
      }
    };

    fetchExpiringSubscriptions();
  }, []);

  // Function to handle navigation when a subscription is clicked
  const handleSubscriptionClick = (subscriptionId) => {
    if(role === 'ADMIN'){
      navigate('/admin/dashboard/subscriptions'); // Navigate to the home section of the dashboard
    }
    if(role === 'CUSTOMER'){
      navigate('/customer/dashboard/subscriptions');
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      sx={{
        "& .MuiDrawer-paper": {
          width: { xs: "100%", sm: 400 },
          padding: 3,
          background: "linear-gradient(135deg, #ffffff, #f3f4f6)",
          boxShadow: "0px 6px 18px rgba(0, 0, 0, 0.2)",
        },
      }}
    >
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb={3}
        pb={1}
        sx={{
          borderBottom: "2px solid rgba(0, 0, 0, 0.1)",
        }}
      >
        <Box display="flex" alignItems="center">
          <NotificationsActiveIcon
            sx={{
              color: "#ff6f61",
              fontSize: 28,
            }}
          />
          <Typography
            variant="h5"
            ml={1}
            sx={{
              fontWeight: "bold",
              color: "#333",
            }}
          >
            Notifications
          </Typography>
        </Box>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box mt={2}>
        {expiringSubscriptions.length > 0 ? (
          <List>
            {infoMessage && <Typography variant="body1" gutterBottom>{infoMessage}</Typography>}

            {expiringSubscriptions.map((subscription) => (
              <ListItem
                key={subscription.id}
                divider
                button
                onClick={() => handleSubscriptionClick(subscription.id)} // Add onClick to handle navigation
                sx={{
                  "&:hover": {
                    backgroundColor: "#f5f5f5", // Light background color on hover
                    cursor: "pointer",
                  },
                }}
              >
                <ListItemText
                  primary={`Plan: ${subscription.plan}`}
                  secondary={
                    <Box>
                      Expires on:{" "}
                      <Typography
                        variant="body2"
                        component="span"
                        sx={{
                          fontWeight: "bold",
                          color: "#333",
                        }}
                      >
                        {new Date(subscription.endDate).toLocaleDateString()}
                      </Typography>
                      <br />
                      <Typography
                        variant="body2"
                        component="span"
                        sx={{
                          color:
                            subscription.daysRemaining <= 2
                              ? "red"
                              : "#333", // Red if 2 or fewer days
                          fontWeight: "bold",
                        }}
                      >
                        {subscription.daysRemaining} day(s) remaining
                      </Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        ) : (
            <Typography
            variant="body1"
            sx={{
              fontSize: "16px",
              color: "#888",
              textAlign: "center",
              padding: 3,
              fontWeight: "bold",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Material-UI Inbox Icon */}
            <InboxIcon
              sx={{
                fontSize: 40,
                // color: "#f3f4f6", // Light gray color for the icon
                marginBottom: 2,
              }}
            />
            No messages at the moment.
          </Typography>
        )}
      </Box>
    </Drawer>
  );
};

export default MailDrawer;
