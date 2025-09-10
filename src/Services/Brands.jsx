import { myAxios } from "./axios";

export const getAllBrands = async (customerId) => {
    const endpoint = `customer/brand/${customerId}`;

    try {
        // Get the token from localStorage
        // const token = localStorage.getItem("token");
        // if (!token) {
        //     throw new Error("No auth token found in localStorage");
        // }

        // Make the API call
        const response = await myAxios.get(endpoint, );

        return response.data; // Return the data from the API response
    } catch (error) {
        console.error("Failed to fetch brands:", error);
        throw error; // Re-throw the error for further handling
    }
};


export const addBrandToCustomer = async (customerId, brandName, brandImage) => {
    const endpoint = `customer/brand/${customerId}`;

    try {

        const token = localStorage.getItem("token");

        // if (!token) {
        //     throw new Error("no token found in storage ");
        // }
        // Create form data
        const formData = new FormData();
        formData.append("BrandName", brandName);
        formData.append("BrandImageURL", brandImage); // Assuming `brandImage` is a File object


        // Make the API call
        const response = await myAxios.post(endpoint, formData,);

        return response.data; // Return the data from the API response
    } catch (error) {
        console.error("Failed to add brand to customer:", error);
        throw error; // Re-throw the error for further handling
    }
};

export const deleteBrand = async (customerId, brandId) => {
    const endpoint = `customer/brand/${customerId}/brands/${brandId}`;

    try {
        // Make the DELETE request
        const response = await myAxios.delete(endpoint);

        // Return the success message from the response
        return response.data; // Should contain the success message and deleted brandId
    } catch (error) {
        console.error("Failed to delete brand:", error);
        throw error; // Re-throw the error for further handling
    }
};
