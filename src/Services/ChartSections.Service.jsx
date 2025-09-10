import myAxios from "./axios";

export const getOrderStatusDistribution = async (customerId) => {
  try {
    const response = await myAxios.get(`/order-status/${customerId}`);
    console.log("repsonve getOrderStatusDistribution",response.data);
    
    return response.data;
  } catch (error) {
    console.error("Error fetching order status distribution:", error);
    return null;
  }
};


export const getMonthlyRevenueAndOrders = async (customerId) => {
  try {
    const response = await myAxios.get(`/orders/revenue/${customerId}`);
    console.log("repsonve getMonthlyRevenueAndOrders",response.data);
    
    return response.data;
  } catch (error) {
    console.error("Error fetching monthly revenue and orders:", error);
    return null;
  }
};

export const getTopSellingProducts = async (customerId) => {
  try {
    const response = await myAxios.get(`/top-selling-products/${customerId}`);
    console.log("repsonve getTopSellingProducts",response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching top-selling products:", error);
    return { success: false, data: [] };
  }
};

export const getProductSalesByMonthAndYear = async (customerId, month , year) => {
    try {
      const url = `/product-sales-by-month-year/${customerId}?month=${month}&year=${year}` 
      
  
      const response = await myAxios.get(url);
      console.log("Response from getProductSalesByMonthAndYear", response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching product sales data:", error);
      return null;
    }
  };
  