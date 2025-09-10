import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Button,
  Dialog,
  TextField,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Paper,
  Avatar,
  TablePagination,
  CircularProgress,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import AddIcon from "@mui/icons-material/Add";
import { appbarcolor, buttoncolor } from "../Services/Constants/Color";
import { addBrandToCustomer, deleteBrand, getAllBrands } from "./../Services/Brands";
import { useSelector } from 'react-redux';
import { use } from "react";
import { showErrorToast, showSuccessToast } from "../helper/toast";
import { getSubscriptionBasedOnCustomerId } from "../Services/admin.service";
import SubscriptionStatus from "../helper/SubscriptionMessage";




export const Brands = () => {
  const [carBrands, setCarBrands] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandImageURL, setNewBrandImageURL] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10); // Rows per page
  const [loading, setLoading] = useState(true); // Loading state
  const [addBrandLoading, setAddBrandLoading] = useState(false);



  const user = useSelector((state) => state.auth.user);
  const customerId = user.id;
  const [subscription, setSubscription] = useState('');
  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const fetchedSubscription = await getSubscriptionBasedOnCustomerId(customerId);
        setSubscription(fetchedSubscription.data.status);
      } catch (error) {
        console.error("Error fetching subscription:", error);
      }
    };
    if (customerId) {
      fetchSubscription();
    }
  }, [customerId]);


  useEffect(() => {
    const fetchBrands = async () => {
      try {
        setLoading(true);
        const data = await getAllBrands(customerId); // Fetch brands from backend


        console.log("getting alll brand list ", data);


        if (data && data.brands) {
          // Ensure brands are sorted by `createdAt` in descending order
          const sortedBrands = data.brands.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setCarBrands(sortedBrands); // Set the sorted brands to state
        }
      } catch (error) {
        console.error("Error fetching brands:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBrands();
  }, [customerId]);

  const handleDelete = async (id) => {
    const brandToDelete = carBrands.find((brand) => brand.id === id);

    if (brandToDelete) {
      Swal.fire({
        title: "Are you sure?",
        text: `You won't be able to revert this! Brand: ${brandToDelete.BrandName}`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: buttoncolor,
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!",
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            const customerId = user.id;

            if (!customerId) {
              showErrorToast("Customer ID is not available in localStorage");
              return;
            }

            // Optimistically remove the brand from the UI
            setCarBrands((prevBrands) =>
              prevBrands.filter((brand) => brand.id !== id)
            );

            // Call the deleteBrand API method
            const response = await deleteBrand(customerId, id);

            if (response) {
              showSuccessToast(`Deleted "${brandToDelete.BrandName}" successfully`);

              // Re-fetch the brands after successful deletion
              const fetchedBrands = await getAllBrands(customerId);
              setCarBrands(fetchedBrands.brands); // Update the list with the latest data
            } else {
              // If deletion fails, revert the optimistic UI update
              setCarBrands((prevBrands) => [
                ...prevBrands,
                brandToDelete, // Revert the deletion
              ]);
              showErrorToast("Something went wrong. Please try again later.");
            }
          } catch (error) {
            console.error("Failed to delete brand:", error);
            showErrorToast("Failed to delete the brand. Please try again.");
          }
        }
      });
    }
  };

  const handleAddBrand = async () => {
    if (!newBrandName || !newBrandImageURL) {
      showErrorToast("Please enter a brand name and image URL.");
      return;
    }

    const newBrand = {
      BrandName: newBrandName,
      BrandImage: newBrandImageURL,
      createdAt: new Date().toISOString(), // Current time for the new brand
      updatedAt: new Date().toISOString(),
    };

    // Optimistically add the new brand to the top of the list
    setCarBrands((prevBrands) => [newBrand, ...prevBrands]);

    setNewBrandName("");
    setNewBrandImageURL("");

    try {
      const response = await addBrandToCustomer(user.id, newBrandName, newBrandImageURL);

      if (response) {
        // Re-fetch brands to update the list with backend's data
        const fetchedBrands = await getAllBrands(customerId);
        const sortedBrands = fetchedBrands.brands.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setCarBrands(sortedBrands);
        showSuccessToast("Brand added successfully!");
      } else {
        showErrorToast("Failed to add the brand. Please try again.");
      }
    } catch (error) {
      console.error("Error adding brand:", error);
      showErrorToast("Failed to add the brand. Please try again.");
    }
  };




  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setNewBrandName("");
    setNewBrandImage(null);
  };

  const filteredCarBrands = carBrands.filter((brand) =>
    brand?.BrandName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };


  // If subscription is expired or pending, show the message
  if (subscription === 'expired' || subscription === 'pending') {
    return <SubscriptionStatus subscription={subscription} />
  }

  return loading ? (
    // Show CircularProgress when loading
    <Box display="flex" justifyContent="center" alignItems="center" height="80vh">
      <CircularProgress />
    </Box>
  ) : (
    <>

      <Box
        display="flex"
        flexDirection="row"
        justifyContent="space-between"
        sx={{
          paddingLeft: { xs: "10px", sm: "20px" },
          width: "100%",
        }}
      >
        <Typography variant="h4" sx={{ fontFamily: "Poppins, sans-serif" }}>
          Brands
        </Typography>
        <Box display="flex" alignItems="center" mt={{ xs: 2, sm: 0 }}>
          <TextField
            label="Search Brands"
            variant="outlined"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              "& .MuiInputBase-root": { height: "40px" },
              "& .MuiOutlinedInput-notchedOutline": { borderRadius: "4px" },
            }}
            InputLabelProps={{ shrink: true }}
          />
          <Button
            variant="contained"
            color="primary"
            onClick={handleOpen}
            sx={{ backgroundColor: appbarcolor, marginLeft: 2 }}
            startIcon={<AddIcon />}
          >
            Add Brand
          </Button>
        </Box>
      </Box>

      <Box sx={{ height: "70vh" }}>
        <Paper elevation={3} sx={{ padding: 2, margin: 3, width: "100%" }}>
          <TableContainer sx={{ maxHeight: "500px", width: "100%" }}>
            {filteredCarBrands.length === 0 ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                sx={{ height: "100%", width: "100%" }}
              >
                <Typography variant="h6" color="text.secondary">
                  No brand available
                </Typography>
              </Box>
            ) : (
              <>
                <Table stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: "bold", fontFamily: "Poppins, sans-serif" }}>
                        SNo
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", fontFamily: "Poppins, sans-serif" }}>
                        Brand Name
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", fontFamily: "Poppins, sans-serif" }}>
                        Brand Image
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", fontFamily: "Poppins, sans-serif" }}>
                        Created at
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", fontFamily: "Poppins, sans-serif" }}>
                        Updated at
                      </TableCell>
                      <TableCell sx={{ fontWeight: "bold", fontFamily: "Poppins, sans-serif" }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} align="center">
                          <CircularProgress />
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCarBrands
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((brand, index) => (
                          <TableRow key={brand.id || index}>
                            <TableCell>{page * rowsPerPage + index + 1}</TableCell>
                            <TableCell>{brand.BrandName}</TableCell>
                            <TableCell>
                              <Avatar src={brand.BrandImage} alt={brand.BrandName} />
                            </TableCell>
                            {/* Check if brand.id is "static" */}
                            {brand.id !== "static" ? (
                              <>
                                <TableCell>{new Date(brand.createdAt).toLocaleDateString()}</TableCell>
                                <TableCell>{new Date(brand.updatedAt).toLocaleDateString()}</TableCell>
                              </>
                            ) : (
                              <>
                                <TableCell>-</TableCell>
                                <TableCell>-</TableCell>
                              </>
                            )}

                            <TableCell>
                              <Tooltip title="Delete">
                                <IconButton
                                  onClick={() => handleDelete(brand.id)}
                                  color="error"
                                  disabled={brand.id === "static"} 
                                  sx={{
                                    filter: brand.id === "static" ? "blur(0.5px)" : "none", // Apply blur for static brands
                                  }}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>


                </Table>
              </>
            )}
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredCarBrands.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </Paper>
      </Box>

      {/* Add Brand Dialog */}
      <Dialog
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: { xs: "90%", sm: "400px" },
            maxWidth: "600px",
            borderRadius: "16px",
            padding: { xs: 2, sm: 4 },
            boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
          },
        }}
      >
        <DialogTitle
          sx={{
            fontFamily: "Poppins, sans-serif",
            fontWeight: "bold",
            fontSize: "1.5rem",
            color: "#333",
            textAlign: "center",
            position: "relative",
          }}
        >
          Add a New Brand
          <IconButton
            aria-label="close"
            onClick={handleClose}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            marginTop: 2,
            paddingX: { xs: 2, sm: 3 },
          }}
        >
          <TextField
            autoFocus
            label="Brand Name"
            type="text"
            variant="outlined"
            value={newBrandName}
            onChange={(e) => setNewBrandName(e.target.value)}
            fullWidth
            sx={{
              "& .MuiInputBase-root": { borderRadius: "8px" },
              "& .MuiOutlinedInput-notchedOutline": { borderColor: "#ccc" },
            }}
          />
          <Box>
            <Typography
              variant="body2"
              sx={{ fontFamily: "Poppins, sans-serif", marginBottom: 1, color: "#555" }}
            >
              Enter Brand Image URL (JPEG/PNG)
            </Typography>
            <TextField
              type="text" // Change this to "text" instead of "file"
              fullWidth
              sx={{
                "& .MuiInputBase-root": { borderRadius: "8px" },
              }}
              value={newBrandImageURL} // Bind the value of the input to the state
              onChange={(e) => {
                const url = e.target.value;
                setNewBrandImageURL(url); // Store the entered URL
              }}
              placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
            />
          </Box>

        </DialogContent>

        <DialogActions
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 2,
            justifyContent: "center",
            padding: { xs: 2, sm: 3 },
          }}
        >

          <Button
            onClick={handleClose}
            sx={{
              backgroundColor: "#f44336",
              color: "white",
              fontFamily: "Poppins, sans-serif",
              fontWeight: "bold",
              borderRadius: "8px",
              padding: "10px 20px",
              width: { xs: "100%", sm: "auto" },
              "&:hover": { backgroundColor: "#e53935" },
              transition: "background-color 0.3s ease",
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddBrand}
            sx={{
              backgroundColor: buttoncolor,
              color: "white",
              fontFamily: "Poppins, sans-serif",
              fontWeight: "bold",
              borderRadius: "8px",
              padding: "10px 20px",
              width: { xs: "100%", sm: "auto" },
              "&:hover": { backgroundColor: "#4caf50" },
              transition: "background-color 0.3s ease",
            }}
            disabled={addBrandLoading}
          >
            {addBrandLoading ? (
              <CircularProgress size={24} sx={{ color: "white", marginRight: 1 }} />
            ) : (
              "Add Brand"
            )}
          </Button>

        </DialogActions>
      </Dialog>

      {/* Footer */}
      <Box sx={{ marginTop: 0, textAlign: "center", width: "100%" }}>
        <Typography sx={{ fontFamily: "Poppins, sans-serif" }} variant="body2" color="text.secondary">
          Copyright@ Xetabots.com 2024
        </Typography>
      </Box>
    </>

  );
};