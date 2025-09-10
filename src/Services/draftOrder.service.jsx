import { myAxios } from "./axios"; // Ensure axios is correctly imported

export const saveOrderAsDraft = async (customerId, billingDetails) => {
  try {
    // Prepare the request payload
    const requestPayload = {
      billingName: billingDetails.billingName,
      customerMobile: billingDetails.customerMobile,
      customerEmail: billingDetails.customerEmail,
      customerAddress: billingDetails.customerAddress,
      gstRate: billingDetails.gstRate,
      status: "Draft", // Set status as Draft for saving as draft
      paymentMethod: billingDetails.paymentMethod,
      companyEmail: billingDetails.companyEmail,
      companyGstNo: billingDetails.companyGstNo,
      companyLogoImage: billingDetails.companyLogoImage,
      companyOrganisationName: billingDetails.companyOrganisationName,
      companyPinCode: billingDetails.companyPinCode,
      companyAddress: billingDetails.companyAddress,
      companyMobile: billingDetails.companyMobile,
    };

    // Make the POST request to the API
    const response = await myAxios.post(
      `/pdf/orders/${customerId}/draft`, // Customer ID is dynamically passed in the URL
      requestPayload
    );

    // Handle the response
    if (response.data.success) {
      console.log("Order saved as draft successfully");
      return response.data;  // Returning the response for further use
    } else {
      console.error("Failed to save order as draft:", response.data.message);
      return { success: false, message: response.data.message };
    }
  } catch (error) {
    console.error("Error saving order as draft:", error);
    return { success: false, message: "An error occurred while saving the order." };
  }
};
export const placeDraftOrder = async (customerId, orderId) => {

  console.log("customerid ",customerId);
  console.log("orderid ",orderId);
  
  
  try {
    // Make the POST request to place the order
    const response = await myAxios.post(`/pdf/orders/${customerId}/${orderId}/place`);

    // Handle the response
    if (response.data.success) {
      console.log("Order placed successfully");
      return response.data; // Returning the response for further use
    } else {
      console.error("Failed to place order:", response.data.message);
      return { success: false, message: response.data.message }; // Returning failure message
    }
  } catch (error) {
    console.error("Error placing order:", error.response || error.message);
    return {
      success: false,
      message: error.response ? error.response.data : "An error occurred while placing the order.",
    };
  }
};

export const getDraftOrderOfCustomer = async (customerId) => {
  try {
    // Make the GET request to fetch draft orders for the customer
    const response = await myAxios.get(
      `/pdf/orders/customers/${customerId}/draft-orders`
    );

    // Handle the response
    if (response.data.success) {
      console.log("Draft orders fetched successfully");
      return response.data.draftOrders; // Returning the draft orders for further use
    } else {
      console.error("Failed to fetch draft orders:", response.data.message);
      return { success: false, message: response.data.message }; // Returning failure message
    }
  } catch (error) {
    console.error("Error fetching draft orders:", error.response || error.message);
    return {
      success: false,
      message: error.response ? error.response.data : "An error occurred while fetching draft orders.",
    };


  }
 
};



export const deleteDraftOrder = async (customerId, orderId) => {
  try {
    // Make the DELETE request to remove the draft order
    const response = await myAxios.delete(`/pdf/orders/${customerId}/draft/${orderId}`);


    // Handle the response
    if (response.data.success) {
      console.log("Draft order deleted successfully");
      return response.data; // Returning the response for further use
    } else {
      console.error("Failed to delete draft order:", response.data.message);
      return { success: false, message: response.data.message }; // Returning failure message
    }
  } catch (error) {
    console.error("Error deleting draft order:", error.response || error.message);
    return {
      success: false,
      message: error.response ? error.response.data : "An error occurred while deleting the draft order.",
    };
  }
};


export const updateProductQuantityOfDraft = async (customerId, productId, additionalQuantity) => {
  try {
    // Make the PATCH request to update product quantity
    const response = await myAxios.patch(
      `/pdf/orders/${customerId}/products/${productId}/update-stock`,
      { additionalQuantity }, // Request payload
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // Handle the response
    if (response.data.success) {
      console.log("Product quantity updated successfully");
      return response.data; // Returning response for further use
    } else {
      console.error("Failed to update product quantity:", response.data.message);
      return { success: false, message: response.data.message }; // Returning failure message
    }
  } catch (error) {
    console.error("Error updating product quantity:", error.response || error.message);
    return {
      success: false,
      message: error.response ? error.response.data : "An error occurred while updating product quantity.",
    };
  }
};



export const deleteProductFromDraftOrder = async (customerId, orderId, productId) => {
  try {
    // Make the DELETE request to remove a product from the draft order
    const response = await myAxios.delete(
      `/pdf/draft-orders/${customerId}/${orderId}/products/${productId}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    // Handle the response
    if (response.data.success) {
      console.log("Product deleted from draft order successfully");
      return response.data; // Returning response for further use
    } else {
      console.error("Failed to delete product from draft order:", response.data.message);
      return { success: false, message: response.data.message }; // Returning failure message
    }
  } catch (error) {
    console.error("Error deleting product from draft order:", error.response || error.message);
    return {
      success: false,
      message: error.response ? error.response.data : "An error occurred while deleting the product from the draft order.",
    };
  }
};
