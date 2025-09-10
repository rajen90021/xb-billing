import React, { useEffect, useState } from "react";
import { Card, CardContent, Typography, Button, Grid, Box, Divider, Chip } from "@mui/material";
import { useSelector } from "react-redux";
import { getSubscriptionBasedOnCustomerId, activateSubscription } from "../Services/admin.service"; // Import the API method
import Swal from "sweetalert2"; // Import SweetAlert2

export default function CustomerSubscriptions() {
  const user = useSelector((state) => state.auth.user);

  // If user is not available or not logged in, handle gracefully
  if (!user) {
    return (
      <Box sx={{ padding: 4, textAlign: "center", minHeight: "80vh" }}>
        <Typography variant="h4">Please log in to view your subscription plans.</Typography>
      </Box>
    );
  }

  const customerId = user.id; // Assuming the user object contains customerId

  // State to store the subscription data
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    // Fetch subscription based on customerId when the component mounts
    const fetchSubscription = async () => {
      try {
        const fetchedSubscription = await getSubscriptionBasedOnCustomerId(customerId);
        setSubscription(fetchedSubscription); // Store subscription data in state
        console.log("Subscription data:", fetchedSubscription);
      } catch (error) {
        console.error("Error fetching subscription:", error);
      }
    };

    if (customerId) {
      fetchSubscription(); // Call the fetch function if customerId is available
    }
  }, [customerId]); // Dependency array ensures the effect runs when customerId changes

  // Default subscription plans
  const subscriptionPlans = [
    {
      duration: "3 Months",
      price: "₹370",
      description: "Perfect for those looking for a short-term plan with great value.",
      planKey: "3-months"
    },
    {
      duration: "6 Months",
      price: "₹620",
      description: "Enjoy significant savings and uninterrupted access for half a year.",
      planKey: "6-months"
    },
    {
      duration: "1 Year",
      price: "₹1000",
      description: "Our best value plan for long-term users who love consistency.",
      planKey: "1-year"
    },
  ];
  const calculateDaysLeft = (endDateSeconds) => {
    const endDate = new Date(endDateSeconds * 1000); // Convert Firestore timestamp to Date
    const now = new Date(); // Current date
    const timeDiff = endDate - now; // Difference in milliseconds
    return Math.ceil(timeDiff / (1000 * 60 * 60 * 24)); // Convert to days and round up
  };
  
  // Helper function to format date (convert _seconds to a readable format)
  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000); // Convert seconds to milliseconds
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  // If the subscription is active, display its details
  const activeSubscription = subscription && subscription.data;


  const handleClick = async (planKey) => {
    console.log("plan key", planKey);
  
    // Show confirmation dialog using SweetAlert2
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to activate the ${planKey} plan? Please note, it may take 2-3 hours to activate your subscription.`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, activate it!",
      cancelButtonText: "Cancel",
      reverseButtons: true, // Swap the order of buttons
    });
  
    // If the user clicked "Yes, activate it!"
    if (result.isConfirmed) {
      try {
        // Show a loading message indicating that the process is being initiated
        Swal.fire({
          title: "Activation in Progress...",
          text: "Your subscription is being activated. Please wait a moment. This may take a few hours.",
          icon: "info",
          allowOutsideClick: false, // Prevent closing the modal by clicking outside
          didOpen: () => {
            Swal.showLoading();
          },
        });
  
        // Activate the subscription with the selected plan
        const response = await activateSubscription(customerId, planKey);
        console.log(response.message); // "Subscription activated successfully"
  
        // Immediately update the UI by setting the subscription state
        setSubscription(response.subscription);
  
        // Close the loading spinner and show success message
        Swal.close(); // Close the loading modal
        Swal.fire("Success!", "Your subscription has been activated. Please allow up to 2-3 hours for full activation.", "success");
  
        // Optionally, re-fetch subscription immediately to make sure the latest status is reflected
        const updatedSubscription = await getSubscriptionBasedOnCustomerId(customerId);
        setSubscription(updatedSubscription); // Update the subscription state with the latest data
  
      } catch (error) {
        console.error("Error activating subscription:", error);
        // Show an error message if the subscription activation fails
        Swal.close(); // Close the loading modal
        Swal.fire("Error", "There was an issue activating your subscription. Please try again later.", "error");
      }
    } else {
      console.log("User canceled the subscription activation.");
    }
  };
  

  return (
    <Box
      sx={{
        padding: 4,
        textAlign: "center",
        minHeight: "80vh",
      }}
    >
      {/* Heading Section */}
      <Typography variant="h3" gutterBottom sx={{  fontFamily: 'Poppins, sans-serif', fontWeight: "bold", color: "primary.main" }}>
        Choose Your Subscription Plan
      </Typography>
      <Typography
        variant="body1"
        sx={{  fontFamily: 'Poppins, sans-serif', color: "text.secondary", maxWidth: 600, margin: "0 auto", marginBottom: 4 }}
      >
        Upgrade your experience today with our flexible subscription plans. Whether you're here for a few months or a whole year, we've got you covered!
      </Typography>

      {/* Subscription Plans */}
      <Grid container spacing={4} justifyContent="center">
        {subscriptionPlans.map((plan, index) => (
          <Grid item key={index} xs={12} sm={6} md={3}>
            <Card
              sx={{
                  fontFamily: 'Poppins, sans-serif',
                backgroundColor: "#fff",
                boxShadow: 4,
                borderRadius: 3,
                transition: "transform 0.3s, box-shadow 0.3s",
                "&:hover": {
                  transform: "translateY(-8px)",
                  boxShadow: 8,
                },
                overflow: "hidden",
              }}
            >
              <CardContent sx={{ padding: 3 }}>
                {/* Show active subscription details if the current plan matches the active subscription */}
                {activeSubscription && activeSubscription.plan === plan.planKey && (
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: -2 }}>
                    {/* Left side: Status with Chip */}
                    <Chip
                      variant="outlined"
                      label={
                        activeSubscription.status === "active"
                          ? "Active"
                          : activeSubscription.status === "expired"
                          ? "Expired"
                          : "Pending"
                      }
                      color={
                        activeSubscription.status === "active"
                          ? "success"
                          : activeSubscription.status === "expired"
                          ? "error"
                          : "warning"
                      }
                      sx={{
                        fontWeight: "bold",
                        textTransform: "uppercase",
                        fontSize: "0.85rem",
                        paddingX: 1.5,
                      }}
                    />

                    {/* Right side: End Date */}
                    <Typography
                      variant="body2"
                      sx={{
                        color: "text.secondary",
                        fontWeight: "bold",
                        fontSize: "0.85rem",
                        marginTop: -0.5,
                      }}
                    >
                      End Date: {formatDate(activeSubscription.endDate._seconds)}
                    </Typography>
                  </Box>
                )}

                {/* Plan duration */}
                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: "bold",
                    color: "primary.main",
                    textTransform: "uppercase",
                    marginBottom: 1,
                  }}
                >
                  {plan.duration}
                </Typography>

                <Divider sx={{ marginY: 2 }} />

                {/* Plan price */}
                <Typography variant="h4" sx={{ fontWeight: "bold", color: "success.main", marginBottom: 2 }}>
                  {plan.price}
                </Typography>

                {/* Plan description */}
                <Typography variant="body2" sx={{ color: "text.secondary", marginBottom: 2, minHeight: "60px" }}>
                  {plan.description}
                </Typography>

                {/* Button to activate or renew subscription */}
                <Button
  variant="contained"
  color="primary"
  sx={{
    borderRadius: 2,
    paddingX: 3,
    paddingY: 1,
    fontWeight: "bold",
    textTransform: "none",
    marginTop: 2,
  }}
  disabled={
    activeSubscription &&
    activeSubscription.plan === plan.planKey &&
    (activeSubscription.status === "active" || activeSubscription.status === "pending") &&
    calculateDaysLeft(activeSubscription.endDate._seconds) > 4 // Allow renewal only within 4 days of expiry
  }
  onClick={() => handleClick(plan.planKey)} // Pass the selected plan
>
  {activeSubscription && activeSubscription.plan === plan.planKey
    ? calculateDaysLeft(activeSubscription.endDate._seconds) <= 4
      ? "Renew Plan" // Show "Renew Plan" when days left <= 4
      : "Activated" // Show "Activated" when subscription is active and >4 days left
    : "Activate My Subscription" // Default text for inactive plans
  }
</Button>

              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Footer Section */}
      <Box
        sx={{ 
          marginTop: 6,
          paddingTop: 4,
          borderTop: "1px solid #ddd",
          color: "text.secondary",
        }}
      >
        <Typography variant="h6" sx={{  fontFamily: 'Poppins, sans-serif', marginBottom: 1, color: "text.primary" }}>
          Why Subscribe?
        </Typography>
        <Typography
          variant="body2"
          sx={{
              fontFamily: 'Poppins, sans-serif',
            maxWidth: 700,
            margin: "0 auto",
            lineHeight: 1.6,
          }}
        >
          By subscribing, you unlock premium features, ad-free browsing, and exclusive content. Choose the plan that suits your needs and enjoy uninterrupted access to all the benefits. Upgrade now and experience the difference!
        </Typography>
      </Box>
    </Box>
  );
}
