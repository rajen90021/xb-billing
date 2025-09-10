// src/services/Customer.jsx

import { myAxios } from "./axios";



export const registerCustomers = async (formData) => {
  console.log("form data details:", formData);
  try {
    // Use myAxios for the POST request
    const response = await myAxios.post('customer/register', formData, {
      headers: {
        'Content-Type': 'multipart/form-data', // Ensure proper content type
      },
    });

    // Return the response data
    return response.data;
  } catch (error) {
    console.log("error ",error)
    // Extract and log the relevant details
    const status = error.response?.status;
    const errorMessage = error.response?.data?.messsage || error.response?.data?.message || "Something went wrong!s";
      console.log("status and error message ",status,errorMessage)
    throw errorMessage || 'Something went wrong!';
  }
};


export const loginCustomer = async (email, password) => {
  try {
    const response = await myAxios.post('customer/login', { email, password });
    console.log("resposne from customer ",response.data)
    return response.data; // Return response data on successful login
  } catch (err) {
    // Default error message
    let errorMessage = 'An error occurred. Please try again later.';

    // Handling different error statuses
    if (err.response?.status === 401) {
      errorMessage = 'Invalid credentials. Please check your password.';
    } else if (err.response?.status === 404) {
      errorMessage = 'Email not found. Please check your email.';
    } else if (err.response?.status === 400) {
      // Handle subscription expired scenario
      if (err.response?.data?.message === 'Your subscription has expired.') {
        errorMessage = 'Your subscription has expired. Please renew your subscription.';
      } else {
        // Handle other 400 errors
        errorMessage = err.response?.data?.message || 'Bad Request. Please try again later.';
      }
    } else if (err.response?.data?.message) {
      // If there's a custom error message from the backend
      errorMessage = err.response.data.message;
    }

    // Throw the error with the appropriate message
    throw new Error(errorMessage);
  }
};


export const updateCustomer = async (userId, updatedData) => {


  console.log("updated data ",updatedData)
  try {
    const response = await myAxios.put(
      `customer/update/${userId}`,
      updatedData,
      {
        headers: {
          'Content-Type': 'multipart/form-data', // Handle file upload and data
        },
      }
    );

    console.log("resposnce from api update ",response.data)
    
    // Return response data
    return response.data.user;
  } catch (error) {
    console.log("error ")
    // Handle errors and provide a meaningful message
    throw error.response?.data?.message || 'Error updating customer info';
  }
};




export const requestPasswordReset = async (gstNo) => {
  console.log('Sending request for GST:', gstNo); // Debugging log
  try {
    const response = await fetch(`http://127.0.0.1:5001/bjm-backend/us-central1/api/customer/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ gstNo }),
    });

    const data = await response.json();
    console.log('Response from API:', data); // Debugging log

    return data;
  } catch (error) {
    console.error('Error in requestPasswordReset:', error);
    throw error;
  }
};


export const resetUserPassword = async ({ token, password }) => {
  console.log('Sending reset password request with token:', token);
  try {
    // Use myAxios to call the reset password endpoint
    const response = await myAxios.post('customer/reset-password', { token, password });
    console.log('Response from resetUserPassword:', response.data);
    return response.data;
  } catch (error) {
    console.error('Error in resetUserPassword:', error);
    const errorMessage = error.response?.data?.message || 'Something went wrong while resetting password.';
    throw errorMessage;
  }
};


// Add Bank Details for Customer
export const addBankDetails = async (customerId, bankDetails, qrCodeFile) => { 
  const formData = new FormData();

  // Append bank details to formData
  formData.append("name", bankDetails.name);
  formData.append("upiId", bankDetails.upiId);
  formData.append("ifscCode", bankDetails.ifscCode);
  formData.append("accountNo", bankDetails.accountNo);
  formData.append("bank", bankDetails.bank);

  // Append QR code file if provided
  if (qrCodeFile) {
    formData.append("qrCode", qrCodeFile);
  }

  try {
    const response = await myAxios.post(
      `/addbank/${customerId}`, // Endpoint for backend route
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log("Bank details added/updated:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error adding/updating Bank details:", error);
    throw error.response?.data?.message || "Something went wrong!";
  }
};




export const addNotesWithTerms = async (customerId, term1, term2, note1, note2) => { 
  const formData = new FormData();

  // Append individual term and note fields to formData
  formData.append("term1", term1 || "");
  formData.append("term2", term2 || "");
  formData.append("note1", note1 || "");
  formData.append("note2", note2 || "");


  try {
    const response = await myAxios.post(
      `/add-notes/${customerId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log("Notes and Terms added:", response.data);
    return response.data;
  } catch (error) {
    console.error("Error adding Notes and Terms:", error);
    throw error.response?.data?.message || "Something went wrong!";
  }
};


