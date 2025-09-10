import { myAxios } from "./axios";
import { useSelector } from "react-redux"; // If you prefer Redux hooks
// Alternatively, extract token directly from localStorage

export const getAllProductOnCustomerId = async (customerId) => {

    
    try {
    
        const response = await myAxios.get(`customer/products/${customerId}/products`, );

        // Check if products are available in the response
        if (response.data && response.data.products) {
            return response.data.products; // Return the array of products
        } else {
            throw new Error("No products found in the response");
        }
    } catch (error) {
        
        console.error("Error fetching products:", error.message);
        return []; // Return an empty array if there is an error
    }
};



// Function to update product based on customer ID and product ID using form-data
export const updateProduct = async (customerId, productId, updatedProductData) => {
    try {
        // Create a FormData object
        const formData = new FormData();

        // Append all fields to FormData
        for (const [key, value] of Object.entries(updatedProductData)) {
            formData.append(key, value);
        }

        // Make a PUT request to update the product with the form-data
        const response = await myAxios.put(
            `customer/products/${customerId}/products/${productId}`,
            formData
        );

        // Log the full response to understand the structure
        console.log(response);

        // Check if the product was successfully updated
        if (response.data && response.data.message === "Product updated successfully") {
            return response.data.product; // Return the updated product details
        } else {
            throw new Error("Failed to update product");
        }
    } catch (error) {
        // Improved error logging
        console.error("Error updating product:", error.response ? error.response.data : error.message);
        return null; // Return null in case of an error
    }
};

// Function to add a product to a customer using form-data
export const addProductToCustomer = async (customerId, productData) => {
    try {
      const formData = new FormData();
  
      // Append all fields to FormData
      for (const key in productData) {
        formData.append(key, productData[key]);
      }
  
      // Send the request with the correct URL
      const response = await myAxios.post(`/customer/products/${customerId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
  
      return response.data;
    } catch (error) {
      console.error("Error adding product:", error.response?.data || error.message);
      throw error.response?.data || { message: "Unknown error occurred." };
    }
  };
  

  // Function to delete a product based on customer ID and product ID
export const deleteProductBasedOnProductIdAndCustomerId = async (customerId, productId) => {
    console.log("customer and product:",productId)
    console.log("customer and product:",customerId)
    try {
        // Make a DELETE request to the specified URL
        const response = await myAxios.delete(
            `customer/products/${customerId}/products/${productId}`
        );

        // Log the full response to understand the structure
        console.log(response);

        // Check if the product was successfully deleted
        if (response.data && response.data.status === true) {
            return {
                status: true,
                message: response.data.message,
                imageDeleted: response.data.imageDeleted,
            }; // Return a success response with message and image deletion status
        } else {
            throw new Error("Failed to delete product");
        }
    } catch (error) {
        // Improved error logging
        console.error("Error deleting product:", error.response ? error.response.data : error.message);
        return null; // Return null in case of an error
    }
};


export const uploadCSVFile = async (customerId, csvFile) => {
    try {
        console.log("csv file from service:", csvFile);
        
        const formData = new FormData();
        formData.append("file", csvFile); // Key must match the backend's expectation

        const response = await myAxios.post(
            `csvexcel/${customerId}/uploadCSV`, // Correct URL
            csvFile, // The file itself (not FormData)
            {
              headers: { "Content-Type": "multipart/form-data" },
            }
          );
          console.log("print data:", response.data);
          return response.data;
     
    } catch (error) {
        console.error("Error uploading CSV file:", error.response?.data || error.message);
        throw error.response?.data || { message: "Failed to upload the file." };
    }
};