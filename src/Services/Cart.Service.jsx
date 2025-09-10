import { toast } from "react-toastify";
import myAxios from "./axios";
import { showErrorToast, showSuccessToast } from "../helper/toast";


export const addProductToCart = async (customerId, productId, cartQuantity) => {
    console.log("CustomerId:", customerId, "ProductId:", productId, "CartQuantity:", cartQuantity);
  
    try {
      // Make the POST request to add the product to the cart
      const response = await myAxios.post(`/cart/${customerId}`, {
        productId,
        cartQuantity,
      });
  
      // Check if the response is successful
      if (response.data.success) {
        if (response.data.message === "Item added to cart") {
          showSuccessToast("Item successfully added to cart!");
          return { success: true, data: response.data, isNewItem: true }; // Return isNewItem flag
        } 
        else if (response.data.message === "Product quantity updated in cart") {
          showSuccessToast("Product quantity updated in cart.");
          return { success: true, data: response.data, isNewItem: false }; // Return isNewItem flag as false
        }
      } else {
        if (response.data.message === "Not enough stock available") {
          showErrorToast("Not enough stock available for this product.");
        } else {
          showErrorToast(response.data.message || "An unknown error occurred.");
        }
        return { success: false, message: response.data.message }; // Return failure message
      }
    } catch (error) {
      console.error("Error adding product to cart:", error);
      if (error.response) {
        showErrorToast(error.response.data.message || "An error occurred while adding the product to the cart.");
        return { success: false, message: error.response.data.message };
      } else {
        showErrorToast("Network error or request timeout.");
        return { success: false, message: "Network error or request timeout." };
      }
    }
  };
  



// Fetch all cart items for a specific customer
export const getAllCartOfCustomer = async (customerId) => {
  try {
      const response = await myAxios.get(`/cart/${customerId}`);
      console.log("API Response:", response);
      if (response.data.success) {
          return response.data;
      } else {
          showErrorToast(response.data.message || "Failed to fetch cart items.");
          return {};
      }
  } catch (error) {
      console.error("Error fetching cart items:", error);
      if (error.response) {
          console.error("Error response data:", error.response.data);
          if (error.response.status === 404) {
              // showErrorToast("Cart not found for this customer.");
          } else {
              showErrorToast(error.response.data.message || "An error occurred while fetching cart items.");
          }
      } else {
          showErrorToast("Network error or request timeout.");
      }
      return {}; // Fallback response
  }
};





// Update product quantity in the cart
// Update product quantity in the cart
export const updateProductQuantityInCart = async (customerId, productId, cartQuantity) => {
  console.log("CustomerId:", customerId, "ProductId:", productId, "CartQuantity:", cartQuantity);

  try {
      // Use the relative path
      const response = await myAxios.put(`/cart/${customerId}/update-quantity/${productId}`, {
          cartQuantity, // The updated quantity
      });

      // Handle the response
      if (response.data.success) {
          // Check if the updatedCartQuantity is returned
          const updatedCartQuantity = response.data.updatedCartQuantity;

          if (updatedCartQuantity !== undefined) {
            showSuccessToast(`Product quantity updated to ${updatedCartQuantity}.`);
          } else {
            showSuccessToast(response.data.message || "Product quantity updated successfully.");
          }
      } else {
          // If the response indicates failure, show the error message from the server
          showErrorToast(response.data.message || "Failed to update product quantity.");
      }
  } catch (error) {
      console.error("Error updating product quantity in cart:", error);

      // Handle different error cases
      if (error.response && error.response.data && error.response.data.message) {
        showErrorToast(error.response.data.message); // Show server-provided error message
      } else {
        showErrorToast("An error occurred while updating the product quantity.");
      }
  }
};




// Remove a product from the cart
export const removeProductFromCart = async (customerId, productId) => {
  console.log("CustomerId:", customerId, "ProductId:", productId);

  try {
    // Use the relative path
    const response = await myAxios.delete(`/cart/${customerId}/remove-item/${productId}`);

    // Handle the response based on success or failure
    if (response.data.success) {
      if (response.data.message === "Product removed from cart") {
        showSuccessToast("Product removed from cart successfully!");
      } else {
        showErrorToast(response.data.message || "Failed to remove product from cart.");
      }
    } else {
      showErrorToast(response.data.message || "Failed to remove product from cart.");
    }
  } catch (error) {
    console.error("Error removing product from cart:", error);
    if (error.response) {
      // API response error (e.g., 400, 500)
      showErrorToast(error.response.data.message || "An error occurred while removing the product from the cart.");
    } else {
      // Network or other error
      showErrorToast("Network error or request timeout.");
    }
  }
};


// Fetch the length of the cart for a specific customer (number of items in the cart)
export const getCartLengthOfCustomer = async (customerId) => {
    try {
      // Make the GET request to fetch the cart length
      const response = await myAxios.get(`/cart/${customerId}/cart-length`);
  
      // Log the response for debugging
      console.log('Cart Length Response:', response);
  
      // Handle the response
      if (response.data.success) {
        return response.data.cartLength; // Return the cart length
      } else {
        showErrorToast("Failed to fetch cart length.");
        return 0; // Return 0 as fallback
      }
    } catch (error) {
      console.error("Error fetching cart length:", error);
  
      // Specific error handling based on the response status
      if (error.response) {
        if (error.response.status === 404) {
          // Cart length not found for this customer, handle if needed
          // showErrorToast("Cart not found for this customer.");
        } else {
          toast.error(error.response.data.message || "An error occurred while fetching cart length.");
        }
      } else {
        showErrorToast("Network error or request timeout.");
      }
      return 0; // Returning 0 as fallback in case of an error
    }
  };
  



  export const updateCartQuantityManually = async (customerId, productId, quantity) => {
    console.log("CustomerId:", customerId, "ProductId:", productId, "Manual Quantity:", quantity);
  
    try {
      // Make the PUT request to update the product quantity manually
      const response = await myAxios.put(`/cart/${customerId}/manual-quantity/${productId}`, {
        quantity, // The manually updated quantity
      });
  
      // Handle the response
      if (response.data.success) {
        showSuccessToast(`Product quantity manually updated to ${quantity}.`);
        return { success: true, data: response.data };
      } else {
        showErrorToast(response.data.message || "Failed to manually update product quantity.");
        return { success: false, message: response.data.message };
      }
    } catch (error) {
      console.error("Error manually updating product quantity in cart:", error);
  
      // Handle different error cases
      if (error.response && error.response.data && error.response.data.message) {
        showErrorToast(error.response.data.message); // Show server-provided error message
        return { success: false, message: error.response.data.message };
      } else {
        showErrorToast("An error occurred while manually updating the product quantity.");
        return { success: false, message: "An error occurred while manually updating the product quantity." };
      }
    }
  };
  