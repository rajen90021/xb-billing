import myAxios from "./axios";

export const placedOrderOfCustomer = async (customerId, formData) => {
    try {
        // Send POST request to the backend API for placing an order with JSON body
        const response = await myAxios.post(`/pdf/placeOrder/${customerId}`, formData, {
            headers: {
                "Content-Type": "application/json", // Set content type to application/json
            },
        });

        // Check the success flag from the response
        if (response.data.success) {
            const { message, orderId, invoiceNumber, orderData, pdfUrl } = response.data;

            // Log or display the success message and order details
            console.log("Order placed successfully:", message);
            console.log("Order ID:", orderId);
            console.log("Invoice Number:", invoiceNumber);
            console.log("Order Data:", orderData);
            console.log("Invoice URL:", pdfUrl);

            // Return the order data and invoice URL for further use
            return {
                success: true,
                orderId,
                invoiceNumber,
                orderData,
                pdfUrl,
            };
        } else {
            // Handle the failure case
            console.error("Failed to place the order:", response.data.message);
            return {
                success: false,
                message: response.data.message,
            };
        }
    } catch (error) {
        // Enhanced error logging
        console.error("Error placing the order:", error);

        if (error.response) {
            // Server responded with a status other than 2xx
            console.error("Response data:", error.response.data);
            console.error("Response status:", error.response.status);
            console.error("Response headers:", error.response.headers);
        } else if (error.request) {
            // No response received from the server
            console.error("Request data:", error.request);
        } else {
            // An error occurred while setting up the request
            console.error("Error message:", error.message);
        }

        return {
            success: false,
            message: "An error occurred while placing the order. Please try again.",
        };
    }
};




export const getAllOrdersOfCustomer = async (customerId) => {
    try {
        // Send GET request to the backend API to fetch all orders for the customer
        const response = await myAxios.get(`/pdf/orders/${customerId}`);



        // Check the success flag from the response
        if (response.data.success) {
            const { orders } = response.data;

            // Log or display the success message and the list of orders
            console.log("Orders fetched successfully:", orders);

            // Return the orders data for further use
            return {
                success: true,
                orders,
            };
        } else {
            // Handle the failure case (no orders found)
            console.error("No orders found for this customer:", response.data.message);
            return {
                success: false,
                message: "order not found ",
            };
        }
    } catch (error) {
        // Enhanced error logging for debugging
        console.error("Error fetching orders:", error);

        if (error.response) {
            // Server responded with a status other than 2xx
            console.error("Response data:", error.response.data);
            console.error("Response status:", error.response.status);
            console.error("Response headers:", error.response.headers);
        } else if (error.request) {
            // No response received from the server
            console.error("Request data:", error.request);
        } else {
            // An error occurred while setting up the request
            console.error("Error message:", error.message);
        }

        return {
            success: false,
            message: "order not found ",
        };
    }
};




export const updateOrder = async (customerId, orderId, updateData) => {
    console.log("Updating Order:", { customerId, orderId, updateData });
  

    console.log("comming here ");
    
    try {
        // Send PATCH request to the backend API for updating the order status and payment status
        const response = await myAxios.patch(`/pdf/orders/${customerId}/${orderId}`, updateData, {
            headers: {
                "Content-Type": "application/json", 
            },
        });
        
        // Check the success flag from the response
        if (response.data.success) {
            console.log("comming here 2 ");
            const { message, updatedFields } = response.data;
            console.log("comming here 3  ");
            // Log or display the success message and the updated fields
            console.log("Order updated successfully:", message);
            console.log("Updated Fields:", updatedFields);

            // Return the updated fields for further use
            console.log("comming here4  ");
            return {
                success: true,
                updatedFields,
            };
        } else {
            // Handle the failure case
            console.error("Failed to update the order:", response.data.message);
            return {
                success: false,
                message: response.data.message,
            };
        }
    } catch (error) {
        // Enhanced error logging
        console.error("Error updating the order:", error);

        if (error.response) {
            // Server responded with a status other than 2xx
            console.error("Response data:", error.response.data);
            console.error("Response status:", error.response.status);
            console.error("Response headers:", error.response.headers);
        } else if (error.request) {
            // No response received from the server
            console.error("Request data:", error.request);
        } else {
            // An error occurred while setting up the request
            console.error("Error message:", error.message);
        }

        return {
            success: false,
            message: "An error occurred while updating the order. Please try again.",
        };
    }
};
