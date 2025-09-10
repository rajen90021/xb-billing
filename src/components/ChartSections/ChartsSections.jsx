import React, { useEffect, useState, useCallback, useMemo } from "react";
import { Grid, Paper, MenuItem, Select, FormControl, InputLabel } from "@mui/material";
import { Chart } from "react-google-charts";
import { getOrderStatusDistribution, getProductSalesByMonthAndYear, getTopSellingProducts } from "../../Services/ChartSections.Service";
import { ShimmerTable } from "react-shimmer-effects";
import { useSelector } from "react-redux";

const ChartsSection = () => {
  // const customerId = "zg4Dur6iahpfqu5LnGrc"; // Replace with dynamic customer ID if needed
  const user = useSelector((state) => state.auth.user); // Get user details from Redux store
    const customerId = user.id;
  const currentYear = String(new Date().getFullYear());
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [loading, setLoading] = useState(true);
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [orderStatus, setOrderStatus] = useState([]);

  const months = useMemo(
    () => [
      { label: "January", value: "01" },
      { label: "February", value: "02" },
      { label: "March", value: "03" },
      { label: "April", value: "04" },
      { label: "May", value: "05" },
      { label: "June", value: "06" },
      { label: "July", value: "07" },
      { label: "August", value: "08" },
      { label: "September", value: "09" },
      { label: "October", value: "10" },
      { label: "November", value: "11" },
      { label: "December", value: "12" },
    ],
    []
  );

  const years = useMemo(() => ["2022", "2023", "2024", "2025"], []);

  const fetchData = useCallback(async () => {
    setLoading(true);

    const fetchProductSales = async () => {
      const promises = months.map(async (month) => {
        const response = await getProductSalesByMonthAndYear(customerId, month.value, selectedYear);
        if (response?.success) {
          const revenue = response.data.reduce((sum, item) => sum + item.totalRevenue, 0);
          const orders = response.data.reduce((sum, item) => sum + item.quantitySold, 0);
          const productDetails = response.data
            .map((item) => `${item.product}: ₹${item.totalRevenue.toLocaleString("en-IN")} (${item.quantitySold} orders)`)
            .join("\n");

          return [month.label, revenue, `Month: ${month.label}\n${productDetails}`, orders, `Month: ${month.label}\n${productDetails}`];
        }
        return [month.label, 0, "", 0, ""];
      });

      return Promise.all(promises);
    };

    const fetchTopProducts = async () => {
      const response = await getTopSellingProducts(customerId);
      return response.success ? [["Product", "Quantity"], ...response.data.map((item) => [item.product, item.quantity])] : [["Product", "Quantity"], ["No Data Available", 0]];
    };

    const fetchOrderStatus = async () => {
      const response = await getOrderStatusDistribution(customerId);
      return response.success && response.data.length ? [["Status", "Count"], ...response.data.map((item) => [item.label, item.value])] : [];
    };

    const [sales, topProducts, orderStatus] = await Promise.all([
      fetchProductSales(),
      fetchTopProducts(),
      fetchOrderStatus(),
    ]);

    setSalesData(sales);
    setTopProducts(topProducts);
    setOrderStatus(orderStatus);
    setLoading(false);
  }, [selectedYear, customerId, months]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const monthlyRevenueData = useMemo(
    () => [["Month", "Revenue", { role: "tooltip", type: "string" }, "Orders", { role: "tooltip", type: "string" }], ...salesData],
    [salesData]
  );

  const comboChartOptions = {
    title: `Monthly Revenue & Orders (${selectedYear})`,
    vAxis: { title: "Amount" },
    hAxis: { title: "Month" },
    seriesType: "bars",
    series: { 1: { type: "line" } },
    colors: ["#1b9e77", "#d95f02"],
  };

  const barChartOptions = {
    title: "Top Selling Products",
    vAxis: { title: "Product" },
    hAxis: { title: "Quantity Sold" },
    chartArea: { width: "70%" },
    colors: ["#ff9800"],
  };

  const pieChartOptions = {
    title: "Order Status Distribution",
    pieHole: 0.4,
    is3D: true,
    pieStartAngle: 100,
    sliceVisibilityThreshold: 0.02,
    legend: { position: "bottom", alignment: "center", textStyle: { fontSize: 14 } },
    colors: ["#8AD1C2", "#9F8AD1", "#D18A99", "#BCD18A", "#D1C28A"],
  };

  return (
    <Grid container spacing={3} sx={{ marginLeft: 2, marginTop: 2, width: "100%", overflowX: "hidden", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <Grid item xs={12}>
        <Paper elevation={3} sx={{ padding: 3, height: "400px", width: "100%", maxWidth: "1300px", margin: "0 auto", boxShadow: 6, borderRadius: 3, position: "relative", overflow: "hidden" }}>
          <FormControl variant="outlined" sx={{ minWidth: 130, backgroundColor: "white", borderRadius: 2, position: "absolute", top: 10, right: 10, zIndex: 10 }}>
            <InputLabel>Year</InputLabel>
            <Select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} label="Year">
              {years.map((year) => (
                <MenuItem key={year} value={year}>
                  {year}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          {loading ? <ShimmerTable row={5} col={3} /> : <Chart chartType="ComboChart" data={monthlyRevenueData} options={comboChartOptions} width="95%" height="300px" />}
        </Paper>
      </Grid>

      <Grid container item xs={12} spacing={2} justifyContent="center">
        <Grid item xs={12} sm={6}>
          <Paper elevation={3} sx={{ padding: 3, width: "100%", maxWidth: "600px", margin: "0 auto", boxShadow: 6, borderRadius: 3 }}>
            {loading ? <ShimmerTable row={3} col={2} /> : <Chart chartType="BarChart" data={topProducts} options={barChartOptions} width="100%" height="250px" />}
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Paper elevation={3} sx={{ padding: 3, width: "100%", maxWidth: "600px", margin: "0 auto", boxShadow: 6, borderRadius: 3 }}>
            {loading ? <ShimmerTable row={3} col={2} /> : <Chart chartType="PieChart" data={orderStatus.length ? orderStatus : [["Status", "Count"], ["No Data", 1]]} options={pieChartOptions} width="100%" height="250px" />}
          </Paper>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default ChartsSection;
