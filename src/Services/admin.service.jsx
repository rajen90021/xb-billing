import { myAxios } from "./axios";

export const getAllCustomer = async () => {
  try {
    const response = await myAxios.get("customer");
    
    // Check if the response contains customers data
    if (response.data && response.data.customers) {
      return response.data.customers; // return the list of customers
    } else {
      throw new Error("No customers data found");
    }
  } catch (error) {
    console.error("Error fetching customers:", error);
    throw error; // re-throw error for calling function to handle
  }
};




export const getSubscriptionBasedOnCustomerId = async (customerId) => {
  try {
    // Make the GET request to fetch subscription details for the given customer ID
    const response = await myAxios.get(`customer/subscription/${customerId}`);

    // Check if the response contains subscription data
    if (response.data && response.data.subscription) {
      const subscription = response.data.subscription;
      // You can transform or manipulate the subscription data here if needed

      return subscription; // return the subscription data
    } else {
      throw new Error("No subscription data found for the customer");
    }
  } catch (error) {
    // Log the error and throw it to be handled by the calling function
    console.error("Error fetching subscription data:", error);
    throw error; // re-throw the error
  }
};


export const updateSubscriptionStatus = async (subscriptionId, status) => {
  try {
    // Prepare the request payload
    const payload = {
      subscriptionId,
      status,
    };

    // Make the PUT request to update subscription status
    const response = await myAxios.put(
      "customer/update-subscription-status",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // Check the response status and return the message if successful
    if (response.data && response.data.status === true) {
      return {
        success: true,
        message: response.data.message, // "Subscription status updated successfully"
      };
    } else {
      throw new Error("Failed to update subscription status");
    }
  } catch (error) {
    // Log and re-throw the error for handling by the calling function
    console.error("Error updating subscription status:", error);
    throw error;
  }
};

export const activateSubscription = async (customerId, subscriptionPlan) => {
  try {
    // Prepare the request payload
    const payload = {
      customerId,
      subscriptionPlan,
    };

    // Make the POST request to activate the subscription
    const response = await myAxios.post(
      "customer/activate", // URL as provided
      payload,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // Check if the response contains the subscription data
    if (response.data && response.data.subscription) {
      const subscription = response.data.subscription;

      return {
        success: true,
        message: response.data.message, // "Subscription activated successfully"
        subscription, // Return the subscription data (id, plan, endDate, status)
      };
    } else {
      throw new Error("Failed to activate subscription");
    }
  } catch (error) {
    // Log and re-throw the error for handling by the calling function
    console.error("Error activating subscription:", error);
    throw error;
  }
};


export const checkExpiringSubscriptions = async () => {
  try {
    // Make the GET request to fetch expiring subscriptions
    const response = await myAxios.get("customer/check-expiring-subscriptions");

    // Check if the response contains subscription data
    if (response.data && response.data.subscriptions) {
      const expiringSubscriptions = response.data.subscriptions;

      // Optionally, you can perform any additional processing on the data here

      return {
        success: true,
        message: response.data.message,
        subscriptions: expiringSubscriptions, // Return the list of expiring subscriptions
      };
    } else {
      throw new Error("No expiring subscriptions found");
    }
  } catch (error) {
    // Log the error and throw it to be handled by the calling function
    console.error("Error checking expiring subscriptions:", error);
    throw error; // Re-throw the error for handling by the calling function
  }
};
