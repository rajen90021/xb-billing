import React, { useEffect, useState, useCallback } from 'react';
import {
    Box, Typography, Card, CardContent, Avatar, Grid, Divider, IconButton, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Button, Stack, Paper, Accordion,
    AccordionSummary, AccordionDetails,
    TableContainer,
    Table,
    TableBody,
    TableRow,
    TableCell,
} from '@mui/material';
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EditIcon from '@mui/icons-material/Edit';
import CloseIcon from '@mui/icons-material/Close';
import { buttoncolor } from "../../Services/Constants/Color";
import { useDispatch, useSelector } from 'react-redux';
import { updateCustomer } from '../../Services/Customer';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { setUser } from '../../Redux/authSlice';
import EditProfileDialog from './EditProfileDialog';
import BankDetailsPage from './BankDetailsPage';
import NotesAndTerms from './NotesAndTerms';

export const UserProfile = () => {
    const [expanded, setExpanded] = useState(false);

    // Get user details from Redux store
    const user = useSelector((state) => state.auth.user);
    const dispatch = useDispatch();
    const token = useSelector((state) => state.auth.token);
    console.log("user id from auth ", user.id);

    const [modalOpen, setModalOpen] = useState(false);
    const [userInfo, setUserInfo] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        role: user?.role || '',
        address: user?.address || '',
        gstNo: user?.gstNo || '',
        mobile: user?.mobile || '',
        organisationsName: user?.organisationsName || '',
        pincode: user?.pincode || '',
        logoImage: user?.logoImage || ''
    });

    const [logoFile, setLogoFile] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        console.log('User details from authSlice profile :', user);
    }, [user]);

    // Memoized functions using useCallback
    const handleOpenModal = useCallback(() => {
        setModalOpen(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setModalOpen(false);
    }, []);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setUserInfo((prevState) => ({ ...prevState, [name]: value }));
    }, []);

    const handleLogoChange = useCallback((e) => {
        const file = e.target.files[0];
        if (file) {
            setLogoFile(file); // Store the actual file object, not the URL.
        }
    }, []);

    const handleSave = useCallback(async () => {
        if (!user?.id) {
            toast.error(" something went wrong. Cannot save profile.");
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            Object.keys(userInfo).forEach((key) => {
                formData.append(key, userInfo[key]);
            });
            if (logoFile) {
                formData.append('logoImage', logoFile);
            }
            console.log("use details before saving in auth slice  ", user);
            // Make sure user.id is available in the request
            const updatedUser = await updateCustomer(user.id, formData);
            dispatch(setUser({ user: updatedUser, token: token }));

            setUserInfo((prevState) => ({
                ...prevState,
                logoImage: updatedUser.logoImage || prevState.logoImage
            }));
            toast.success('Profile updated successfully!', updatedUser);
            console.log("use details after saving in auth slice  ", user);

            setLoading(false);
            handleCloseModal();
        } catch (error) {
            console.log(error);
            toast.error(error.message || 'Failed to update profile');
            setLoading(false);
        }
    }, [user, userInfo, logoFile, dispatch, token, handleCloseModal]);

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', backgroundColor: '#e0f7fa', overflowY: 'auto', flexGrow: 1 }}>
            <Box component="main" sx={{ p: 2, backgroundColor: '#ffffff', borderRadius: 2, boxShadow: 1 }}>
                <Box sx={{ textAlign: 'center', mb: 4 }}>
                    <img
                        src={userInfo.logoImage}
                        alt="Logo"
                        style={{ height: 200, marginBottom: '16px' }}
                    />
                    <Typography variant="h5" component="div" sx={{ mb: 2, fontWeight: 'bold', fontFamily: 'Poppins, sans-serif' }}>
                        {userInfo.organisationsName}
                    </Typography>
                </Box>

                <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4, fontWeight: 'bold', textAlign: 'center', fontFamily: 'Poppins, sans-serif' }}>
                    Admin Profile
                </Typography>

                <Grid container spacing={3}>
                    {/* Left Column (Profile Picture and Name) */}
                    <Grid item xs={12} md={4}>
                        <Card sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            height: '100%',
                            boxShadow: 4,
                            borderRadius: 3,
                            transition: 'all 0.3s ease-in-out',
                            '&:hover': {
                                boxShadow: 8,
                                transform: 'scale(1.03)',
                            },
                            backgroundColor: '#f5f5f5',
                        }}>
                            <CardContent sx={{ marginTop: "100px", display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 3 }}>
                                <Avatar sx={{ width: 200, height: 200, mb: 2, border: '3px solid #00796b' }} src={userInfo.logoImage} alt="Admin Avatar" />
                                <Typography variant="h5" component="div" sx={{ mb: 1, fontWeight: 'bold', fontFamily: 'Poppins, sans-serif', color: '#333' }}>
                                    {userInfo.firstName} {userInfo.lastName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.9rem' }}>
                                    {userInfo.email}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Right Column (Profile Information with Sections) */}
                    <Grid item xs={12} md={8}>
                        <Card sx={{
                            height: '100%',
                            boxShadow: 4,
                            borderRadius: 3,
                            backgroundColor: '#ffffff',
                            padding: 3,
                            transition: 'all 0.3s ease-in-out',
                            '&:hover': {
                                boxShadow: 8,
                            }
                        }}>
                           {/* Profile Information Table */}
<Box sx={{ mb: 1}}>
    <Typography variant="h6" sx={{
        fontWeight: 'bold',
        fontSize: '1.75rem',
        fontFamily: 'Poppins, sans-serif',
        mb: 3,
        color: '#00796b'
    }}>
        Profile Information
    </Typography>

    <TableContainer >
        <Table>
            <TableBody>
                <TableRow>
                    <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>Role:</strong></TableCell>
                    <TableCell sx={{ fontWeight: '400', color: '#555' }}>{userInfo.role}</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>Address:</strong></TableCell>
                    <TableCell sx={{ fontWeight: '400', color: '#555' }}>{userInfo.address}</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>GST No:</strong></TableCell>
                    <TableCell sx={{ fontWeight: '400', color: '#555' }}>{userInfo.gstNo}</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>Mobile:</strong></TableCell>
                    <TableCell sx={{ fontWeight: '400', color: '#555' }}>{userInfo.mobile}</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>Organisation Name:</strong></TableCell>
                    <TableCell sx={{ fontWeight: '400', color: '#555' }}>{userInfo.organisationsName}</TableCell>
                </TableRow>
                <TableRow>
                    <TableCell sx={{ fontWeight: '500', color: '#555' }}><strong>Pincode:</strong></TableCell>
                    <TableCell sx={{ fontWeight: '400', color: '#555' }}>{userInfo.pincode}</TableCell>
                </TableRow>
            </TableBody>
        </Table>
    </TableContainer>

    {/* Edit Button */}
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 4 }}>
        <IconButton onClick={handleOpenModal} sx={{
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
</Box>

                        </Card>
                    </Grid>
                </Grid>

            </Box>

            {/* EditProfileDialog component */}
            <EditProfileDialog
                modalOpen={modalOpen}
                handleCloseModal={handleCloseModal}
                userInfo={userInfo}
                handleChange={handleChange}
                handleLogoChange={handleLogoChange}
                logoFile={logoFile}
                handleSave={handleSave}
                loading={loading}
                buttoncolor={buttoncolor}
            />

            <Box sx={{ padding: 2, boxShadow: 1, marginBottom: 1, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary">
                    <strong>Please Note:</strong> These bank details and terms and conditions will be added to your billing information. Ensure you provide accurate information for seamless transactions and bill generation.
                </Typography>
            </Box>

            <BankDetailsPage />

            <Box sx={{ padding: 2, boxShadow: 1, marginBottom: 1, textAlign: 'center' }}>
                <Typography variant="body1" color="text.secondary">
                    <strong>Please Note:</strong> note & terms and conditions will be added to your billing information. Ensure you provide accurate information for seamless transactions and bill generation.
                </Typography>
            </Box>

            <NotesAndTerms />
        </Box>
    );
};
