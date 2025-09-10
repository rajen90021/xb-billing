import React, { useState } from "react";
import { Typography, Grid, TextField, Card, IconButton, Button, Avatar, Dialog, DialogActions, DialogContent, DialogTitle, Box } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { keyframes } from "@emotion/react";
import { addNotesWithTerms } from "../../Services/Customer";
import { useSelector } from "react-redux";

// Animation for modal opening
const fadeIn = keyframes`
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
`;

const NotesAndTerms = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [notes, setNotes] = useState({ note1: "", note2: "" });
    const [terms, setTerms] = useState({ term1: "", term2: "" });
    const [openModal, setOpenModal] = useState(false); // Modal state
  
    // Access customerId from Redux store (user data)
      const user = useSelector((state) => state.auth.user); // Get user details from Redux store
      const customerId = user.id

  
  // Toggle edit mode
  const toggleEdit = () => {
    setOpenModal(true); // Open the modal when Edit button is clicked
  };

  // Handle changes in input fields
  const handleChange = (e, section, key) => {
    const { value } = e.target;
    if (section === "notes") {
      setNotes((prev) => ({ ...prev, [key]: value }));
    } else {
      setTerms((prev) => ({ ...prev, [key]: value }));
    }
  };

  const handleSave = async () => {
    console.log("Saved Notes and Terms:", notes, terms);

    // Ensure customerId exists before calling the API
    if (!customerId) {
      console.error("Customer ID is missing.");
      return;
    }

    try {
      await addNotesWithTerms(customerId, terms.term1, terms.term2, notes.note1, notes.note2);  // Pass customerId, notes, and terms to the service
      console.log("Notes and Terms successfully added.");
    } catch (error) {
      console.error("Failed to add Notes and Terms:", error);
    }

    setOpenModal(false); // Close modal after saving
};




  return (
    <Grid container spacing={3} sx={{ padding: 3 }}>
      {/* Left Side: Image */}
      <Grid item xs={12} md={4}>
        <Card
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            height: "100%",
            boxShadow: 4,
            borderRadius: 3,
            transition: "all 0.3s ease-in-out",
            "&:hover": {
              boxShadow: 8,
              transform: "scale(1.03)",
            },
            backgroundColor: "#f5f5f5",
            p: 3,
          }}
        >
          <Avatar
            sx={{
              width: 150,
              height: 150,
              mb: 2,
            }}
            src="/images/noteandterm.png" // Correct path
            alt="Notes and Terms Image"
          />
        </Card>
      </Grid>

      {/* Right Side: Notes & Terms */}
      <Grid item xs={12} md={8}>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 2 }}>
          Notes & Terms
        </Typography>

        <Card
          sx={{
            p: 3,
            boxShadow: 4,
            borderRadius: 2,
            transition: "all 0.3s ease-in-out",
            "&:hover": { boxShadow: 8 },
            backgroundColor: "#ffffff",
            position: "relative",
          }}
        >
          {/* Notes Section */}
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 2 }}>
            Notes
          </Typography>
          <Grid container spacing={3}>
            {["note1", "note2"].map((key, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Typography sx={{ fontWeight: "bold", mb: 1 }}>{`Note ${index + 1}`}</Typography>
                <Typography>{notes[key] || "Not Available"}</Typography>
              </Grid>
            ))}
          </Grid>

          {/* Terms and Conditions Section */}
          <Typography variant="h6" sx={{ fontWeight: "bold", mt: 4, mb: 2 }}>
            Terms & Conditions
          </Typography>
          <Grid container spacing={3}>
            {["term1", "term2"].map((key, index) => (
              <Grid item xs={12} md={6} key={index}>
                <Typography sx={{ fontWeight: "bold", mb: 1 }}>{`Term ${index + 1}`}</Typography>
                <Typography>{terms[key] || "Not Available"}</Typography>
              </Grid>
            ))}
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
            <IconButton onClick={toggleEdit} sx={{
              backgroundColor: '#00796b',
              color: '#fff',
              '&:hover': {
                backgroundColor: '#004d40',
              },
              borderRadius: '50%',
              padding: '10px',
              boxShadow: 2
            }}>
              <EditIcon />
            </IconButton>
          </Box>
        </Card>
      </Grid>

      {/* Modal for Editing Notes and Terms */}
      <div>
  <Dialog open={openModal} onClose={() => setOpenModal(false)} maxWidth="md" fullWidth>
    <DialogTitle
      sx={{
        fontWeight: "bold",
        fontSize: "1.5rem", // Reduced font size
        textAlign: "center",
        color: "#00796b",
        paddingBottom: 1.5, // Reduced padding bottom
        borderBottom: "2px solid #00796b",
      }}
    >
      Notes & Terms
    </DialogTitle>

    <DialogContent sx={{ padding: "1.5rem 2rem", backgroundColor: "#f9f9f9" }}> 
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1, color: "#00796b" }}>
            Notes
          </Typography>
          {["note1", "note2"].map((key, index) => (
            <Grid item xs={12} key={index}>
              <TextField
                label={`Details for Note ${index + 1}`}
                multiline
                rows={3} 
                fullWidth
                variant="outlined"
                value={notes[key]}
                onChange={(e) => handleChange(e, "notes", key)}
                sx={{
                  mb: 2,  
                  borderRadius: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                  "& .MuiInputLabel-root": {
                    color: "#00796b",
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#00796b",
                  },
                }}
              />
            </Grid>
          ))}
        </Grid>

      
        <Grid item xs={12}>
          <Typography variant="h6" sx={{ fontWeight: "bold", mb: 1, color: "#00796b" }}>
            Terms & Conditions
          </Typography>
          {["term1", "term2"].map((key, index) => (
            <Grid item xs={12} key={index}>
              <TextField
                label={`Details for Term ${index + 1}`}
                multiline
                rows={3}  
                fullWidth
                variant="outlined"
                value={terms[key]}
                onChange={(e) => handleChange(e, "terms", key)}
                sx={{
                  mb: 2, 
                  borderRadius: 2,
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                  "& .MuiInputLabel-root": {
                    color: "#00796b",
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#00796b",
                  },
                }}
              />
            </Grid>
          ))}
        </Grid>
      </Grid>
    </DialogContent>

    {/* Action Buttons */}
    <DialogActions sx={{ justifyContent: "center", padding: "1rem 2rem" }}> 
      <Button
        onClick={() => setOpenModal(false)}
        color="secondary"
        variant="outlined"
        sx={{
          fontWeight: "bold",
          padding: "0.6rem 1.8rem",  
          borderRadius: "25px",
          borderColor: "#00796b",
          "&:hover": {
            borderColor: "#004d40",
            backgroundColor: "#f5f5f5",
          },
        }}
      >
        Cancel
      </Button>
      <Button
        onClick={handleSave}
        color="primary"
        variant="contained"
        sx={{
          fontWeight: "bold",
          padding: "0.6rem 1.8rem",  
          borderRadius: "25px",
          backgroundColor: "#00796b",
          "&:hover": {
            backgroundColor: "#004d40",
          },
        }}
      >
        Save Changes
      </Button>
    </DialogActions>
  </Dialog>
</div>

    </Grid>
  );
};

export default NotesAndTerms;