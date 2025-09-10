// src/components/SubscriptionStatus.js
import React from 'react';
import { Box, Typography } from '@mui/material';

const SubscriptionStatus = ({ subscription }) => {
  if (subscription === 'expired' || subscription === 'pending') {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" flexDirection="column" height="70vh">
        {/* Conditional message based on subscription status */}
        {subscription === 'expired' ? (
          <>
            <Typography variant="h5" color="error" sx={{ fontFamily: 'Poppins, sans-serif', marginBottom: 2 }}>
              Your subscription has expired. Please renew to access the Brand.
            </Typography>
            <img
              src="/images/subscription.gif" // Use a different image for expired subscription
              alt="Subscription Expired"
              style={{ maxWidth: '300px', width: '100%' }}
            />
          </>
        ) : (
          <>
            <Typography variant="h5" color="warning" sx={{ fontFamily: 'Poppins, sans-serif', marginBottom: 2 }}>
              Your subscription is pending. Please wait for activation or renew your subscription.
            </Typography>
            <img
              src="/images/subscription.gif" // Use a different image for pending subscription
              alt="Subscription Pending"
              style={{ maxWidth: '300px', width: '100%' }}
            />
          </>
        )}
      </Box>
    );
  }
  return null;
};

export default SubscriptionStatus;
