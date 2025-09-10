import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Grid, TextField, Button, Typography, IconButton } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const EditProfileDialog = ({ modalOpen, handleCloseModal, userInfo, handleChange, handleLogoChange, logoFile, handleSave, loading, buttoncolor }) => {
  return (
    <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 'bold', color: '#333', fontSize: '1.5rem' }}>
        Edit Profile
      </DialogTitle>
      <CloseButton handleCloseModal={handleCloseModal} />
      <DialogContent sx={{ paddingTop: 3 }}>
        <Grid container spacing={3}>
          <ProfileInput label="First Name" name="firstName" value={userInfo.firstName} handleChange={handleChange} />
          <ProfileInput label="Last Name" name="lastName" value={userInfo.lastName} handleChange={handleChange} />
          <ProfileInput label="Email" name="email" value={userInfo.email} handleChange={handleChange} />
          <ProfileInput label="Address" name="address" value={userInfo.address} handleChange={handleChange} />
          <ProfileInput label="GST No." name="gstNo" value={userInfo.gstNo} handleChange={handleChange} />
          <ProfileInput label="Mobile" name="mobile" value={userInfo.upiId} handleChange={handleChange} />
          <ProfileInput label="Organisation Name" name="organisationsName" value={userInfo.organisationsName} handleChange={handleChange} />
          <ProfileInput label="Pincode" name="pincode" value={userInfo.pincode} handleChange={handleChange} />
          <UploadLogoField handleLogoChange={handleLogoChange} logoFile={logoFile} />
        </Grid>
      </DialogContent>
      <DialogActions sx={{ paddingBottom: 3 }}>
        <SaveButton handleSave={handleSave} loading={loading} buttoncolor={buttoncolor} />
        <CancelButton handleCloseModal={handleCloseModal} />
      </DialogActions>
    </Dialog>
  );
};

const CloseButton = ({ handleCloseModal }) => (
  <IconButton
    aria-label="close"
    onClick={handleCloseModal}
    sx={{
      position: 'absolute',
      right: 8,
      top: 8,
      color: (theme) => theme.palette.grey[500],
    }}
  >
    <CloseIcon />
  </IconButton>
);

const ProfileInput = ({ label, name, value, handleChange }) => (
  <Grid item xs={12} md={6}>
    <TextField
      margin="dense"
      label={label}
      type="text"
      fullWidth
      variant="outlined"
      name={name}
      value={value}
      onChange={handleChange}
      sx={{ borderRadius: 2 }}
    />
  </Grid>
);

const UploadLogoField = ({ handleLogoChange, logoFile }) => (
  <Grid item xs={12}>
    <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 1 }}>
      Upload Logo
    </Typography>
    <label
      htmlFor="logo-upload"
      style={{
        border: '1px dashed #ccc',
        padding: '20px',
        borderRadius: '8px',
        cursor: 'pointer',
        display: 'inline-block',
        transition: 'all 0.3s ease',
        width: '100%',
      }}
    >
      <Typography variant="body2" sx={{ color: '#757575' }}>Click to Upload Logo</Typography>
      <input
        type="file"
        accept="image/*"
        id="logo-upload"
        onChange={handleLogoChange}
        style={{ display: 'none' }}
      />
    </label>
    {logoFile && (
      <img
        src={logoFile}
        alt="Logo Preview"
        style={{
          marginTop: '10px',
          maxHeight: '100px',
          objectFit: 'contain',
          borderRadius: '8px',
          boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.1)',
        }}
      />
    )}
  </Grid>
);

const SaveButton = ({ handleSave, loading, buttoncolor }) => (
  <Button
    onClick={handleSave}
    sx={{
      backgroundColor: buttoncolor,
      color: 'white',
      '&:hover': { backgroundColor: buttoncolor },
      borderRadius: 3,
      textTransform: 'capitalize',
      padding: '8px 20px',
    }}
    disabled={loading}
  >
    {loading ? 'Saving...' : 'Save'}
  </Button>
);

const CancelButton = ({ handleCloseModal }) => (
  <Button
    onClick={handleCloseModal}
    sx={{
      backgroundColor: '#e0e0e0',
      color: '#000000',
      '&:hover': { backgroundColor: '#bdbdbd' },
      borderRadius: 3,
      textTransform: 'capitalize',
      padding: '8px 20px',
    }}
  >
    Cancel
  </Button>
);

export default EditProfileDialog;
