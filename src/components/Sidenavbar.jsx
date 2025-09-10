import * as React from 'react';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

import { styled, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import MuiDrawer from '@mui/material/Drawer';
import MuiAppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import CssBaseline from '@mui/material/CssBaseline';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import InboxIcon from '@mui/icons-material/MoveToInbox';
import MailIcon from '@mui/icons-material/Mail';
import NotificationsIcon from '@mui/icons-material/Notifications';
import HomeIcon from '@mui/icons-material/Home';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import LogoutIcon from '@mui/icons-material/Logout'; // Import the Logout icon
import ProductsIcon from '@mui/icons-material/Category'; // Change this if you're using a different icon
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import { Badge, Chip, Menu, MenuItem } from '@mui/material';
import { AccountCircle } from '@mui/icons-material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import { useDispatch, useSelector } from 'react-redux';
import CarCrashIcon from '@mui/icons-material/CarCrash';
import Tooltip from '@mui/material/Tooltip';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import GroupAddIcon from '@mui/icons-material/GroupAdd';
import { appbarcolor, buttoncolor } from "../Services/Constants/Color";
import { ClearUser } from '../Redux/authSlice';
import { fetchCartLength } from '../Redux/cartslice';
import DraftsIcon from '@mui/icons-material/Drafts';
import MailDrawer from './AppBarWithMailDrawer';
import { checkExpiringSubscriptions, getSubscriptionBasedOnCustomerId } from '../Services/admin.service';
import Avatar from '@mui/material/Avatar';
import PersonIcon from '@mui/icons-material/Person';
import SubscriptionsIcon from '@mui/icons-material/Subscriptions';
const drawerWidth = 250;

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: `calc(${theme.spacing(8)} + 1px)`,
  },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  padding: theme.spacing(0, 1),
  // necessary for content to be below app bar
  ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  backgroundColor: appbarcolor,
  variants: [
    {
      props: ({ open }) => open,
      style: {
        marginLeft: drawerWidth,
        width: `calc(100% - ${drawerWidth}px)`,
        transition: theme.transitions.create(['width', 'margin'], {
          easing: theme.transitions.easing.sharp,
          duration: theme.transitions.duration.enteringScreen,
        }),
      },
    },
  ],
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    variants: [
      {
        props: ({ open }) => open,
        style: {
          ...openedMixin(theme),
          '& .MuiDrawer-paper': openedMixin(theme),
        },
      },
      {
        props: ({ open }) => !open,
        style: {
          ...closedMixin(theme),
          '& .MuiDrawer-paper': closedMixin(theme),
        },
      },
    ],
  }),
);

export default function Sidenavbar() {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [mailDrawerOpen, setMailDrawerOpen] = React.useState(false);
  const [expiringCount, setExpiringCount] = React.useState(0); // State to hold the count of expiring subscriptions
  const user = useSelector((state) => state.auth.user);
  const handleChange = (event) => {
    setAuth(event.target.checked);
  };
  const dispatch = useDispatch();
  const { itemCount, status, error } = useSelector((state) => state.cart);

  const handleMailDrawerClose = () => {
    setMailDrawerOpen(false);
  };

  const handleMailClick = () => {
    setMailDrawerOpen(true);
  };
//  // Print the itemCount value
//  console.log("Item Count:", itemCount);

const customerId = user.id; // Assuming the user object contains customerId

  // State to store the subscription data
  const [subscription, setSubscription] = React.useState(null);
  const [enddate,setEndDate]= React.useState("null");

  React.useEffect(() => {
    // Fetch subscription based on customerId when the component mounts
    const fetchSubscription = async () => {
      try {
        const fetchedSubscription = await getSubscriptionBasedOnCustomerId(customerId);
        // console.log("Plan is: ", fetchedSubscription?.data?.plan);

        
        setSubscription(fetchedSubscription?.data?.plan); // Store subscription data in state
      // Convert the end date to a human-readable format
      if (fetchedSubscription?.data?.endDate) {
        const endDateTimestamp = fetchedSubscription.data.endDate._seconds * 1000; // Convert seconds to milliseconds
        const readableEndDate = new Date(endDateTimestamp).toLocaleDateString(); // Format the date
        setEndDate(readableEndDate);
        console.log("Readable End Date:", readableEndDate);
      } else {
        setEndDate(null); // Handle missing endDate
      }
        console.log("endd date is ",fetchedSubscription?.data?.endDate);
        
        console.log("Subscription data:", fetchedSubscription);
      } catch (error) {
        console.error("Error fetching subscription:", error);
      }
    };

    if (customerId) {
      fetchSubscription(); // Call the fetch function if customerId is available
    }
  }, [customerId]);

  const token = useSelector((state) => state.auth.token); // Get token from Redux store
   // Get user details from Redux store
  const loggedin = useSelector((state)=>state.auth.isLoggedIn)  
  const role = user?.role;  // Assuming user has a 'role' field


   // Fetch expiring subscriptions on component mount
   React.useEffect(() => {
    const fetchExpiringSubscriptions = async () => {
      try {
        const response = await checkExpiringSubscriptions();
        const { subscriptions } = response;
        setExpiringCount(subscriptions?.length || 0); // Set the count of expiring subscriptions
      } catch (error) {
        console.error('Failed to fetch expiring subscriptions:', error);
      }
    };

    fetchExpiringSubscriptions();
  }, []);
  React.useEffect(() => {
    // Fetch cart length when the component mounts
    dispatch(fetchCartLength(user.id));
  }, [dispatch, user.id]);

   React.useEffect(() => {
         console.log('User details from authSlice:', user);
         console.log('Auth token:', token);
     }, [user, token]); // Logs whenever user or token changes
 

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };


  const handleDashboardNavigation = () => {
    
    if(role== 'ADMIN'){
      navigate('/admin/dashboard'); // Navigate to the home section of the dashboard

    }
  };

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  const handleLogout = () => {
    // localStorage.removeItem("authToken");
    // localStorage.removeItem('token');
    // localStorage.removeItem("userDetails");
    dispatch(ClearUser());
    navigate("/login");
  };

  const navigateTo = (path) => {
    navigate(path);
  };
  const handleCartClick = () => {
    navigate('/customer/dashboard/cart'); // Change this to your cart route
  };
  const activeStyle = {
    color: appbarcolor, // Text color
  };


  
  return (

    <>
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="fixed" open={open}>
  <Toolbar>
    <IconButton
      color="inherit"
      aria-label="open drawer"
      onClick={handleDrawerOpen}
      edge="start"
      sx={[
        {
          marginRight: 5,
        },
        open && { display: 'none' },
      ]}
    >
      <MenuIcon />
    </IconButton>
    {user?.logoImage ? (
      <img
        src={user.logoImage}
        alt="Organization Logo"
        style={{ height: '50px', width: '50px', borderRadius: '50%' }}
      />
    ) : (
      <CarCrashIcon sx={{ color: 'red' }} /> // Fallback to CarCrashIcon if logoImage is unavailable
    )}
    <Typography
      onClick={handleDashboardNavigation}
      variant="h6"
      noWrap
      component="div"
      sx={{
        cursor: 'pointer',
        flexGrow: 1,
        fontFamily: 'Poppins, sans-serif',
        fontWeight: 'bold',
        color:'white',
        paddingLeft:2
      }}
    >
    {user?.organisationsName || 'Organisation Name'}
    </Typography>
    
  
  {
   
    role == 'CUSTOMER' && (
      <>

      {/* Trial End Date Text (Always Visible for CUSTOMER) */}
    <Typography variant="body1" sx={{ marginRight: 5, fontFamily: 'Poppins, sans-serif', color: 'white' }}>
      {enddate ? `Trial Ends On: ${enddate}` : "No end date available"}
    </Typography>

       
       {subscription === "1-month" && (
        


<Tooltip
title={enddate ? `Trial Ends On: ${enddate}` : "No end date available"}
arrow
placement="top"
>
<Chip
  variant="outlined"
  label="Trial"
  color="primary"
  sx={{
    marginRight: 5,
    color: "white",
    fontFamily: 'Poppins, sans-serif',
    cursor: "pointer",
  }}
/>
</Tooltip>


        
        )}

    
          <Badge badgeContent={expiringCount} color="primary">
      <MailIcon color="white" onClick={handleMailClick} />
    </Badge>

    <Box sx={{ marginLeft: 4 }}> {/* Box to add spacing between the badges */}
        <Badge badgeContent={itemCount} color="error" sx={{ marginRight: 5 }}>
          <IconButton onClick={handleCartClick} sx={{ color: 'white' }}>
            <ShoppingCartIcon />
          </IconButton>
        </Badge>
      </Box>
    </>
    )
  }
  
    
    <div>
  <IconButton
    size="large"
    aria-label="account of current user"
    aria-controls="menu-appbar"
    aria-haspopup="true"
    onClick={handleMenu}
    color="inherit"
    sx={{marginRight:3}}
  >
    <AccountCircle sx={{ fontSize: 40 }} />
  </IconButton>
  <Menu
    id="menu-appbar"
    anchorEl={anchorEl}
    anchorOrigin={{
      vertical: 'top',
      horizontal: 'right',
    }}
    keepMounted
    transformOrigin={{
      vertical: 'top',
      horizontal: 'right',
    }}
    open={Boolean(anchorEl)}
    onClose={handleClose}
  
  >

<Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    padding: 2,
                    textAlign: 'center',
                    borderBottom: '1px solid #e0e0e0',
                  }}
                >
                  {/* Avatar with the First Letter of the Username */}
                  <Avatar sx={{
                    bgcolor: '#007BFF', // Dynamic background color can be set here
                    width: 56,
                    height: 56,
                    fontSize: 24,
                    marginBottom: 1,

                  }}>
                    {user?.firstName?.charAt(0).toUpperCase() || '?'}
                  </Avatar>



                  {/* Display Username and Email at the Top */}
                  <Box sx={{ padding: 2, textAlign: 'center', borderBottom: '1px solid #e0e0e0' }}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                        {user?.firstName || 'First Name'} {user?.lastName || 'Last Name'}
                      </Typography>

                    </Typography>
                    <Typography variant="body2" sx={{ color: 'gray' }}>
                      {user?.email || 'Email Address'}
                    </Typography>
                  </Box>
                </Box>
                <MenuItem onClick={() => {
                  handleClose();

                  // Conditionally navigate based on the user's role
                  if (role === 'CUSTOMER') {
                    navigate('/customer/dashboard/user-profile');
                  } else if (role === 'ADMIN') {
                    navigate('/admin/dashboard/user-profile');
                  } // Change this path to your actual UserProfile route
                }} sx={{
                  padding: '12px',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    transform: 'scale(1.05)',
                  },
                }}>
                  <ListItemIcon>
                    <PersonIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Profile" />
                </MenuItem>

                <MenuItem onClick={() => {
                  handleClose();

                  // Conditionally navigate based on the user's role
                  if (role === 'CUSTOMER') {
                    navigate('/customer/dashboard/subscriptions');
                  } else if (role === 'ADMIN') {
                    navigate('/admin/dashboard/subscriptions');
                  } // Change this path to your actual UserProfile route
                }} sx={{
                  padding: '12px',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    transform: 'scale(1.05)',
                  },

                }}>
                  <ListItemIcon>
                    <SubscriptionsIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="My Subscriptions" />
                </MenuItem>
                <MenuItem onClick={() => {
                  handleClose();
                  handleLogout(); // Call the logout function
                }} sx={{
                  padding: '12px',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    transform: 'scale(1.05)',
                  },
                }}>
                  <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                  </ListItemIcon>
                  <ListItemText primary="Logout" />
                </MenuItem>

              </Menu>
</div>

  </Toolbar>
</AppBar>

      <Drawer variant="permanent" open={open}   onMouseEnter={() => setOpen(true)} >
        <DrawerHeader>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          </IconButton>
        </DrawerHeader>
        <Divider />

      

{
  role =='CUSTOMER' && (
<List>
  {['Home'].map((text) => (
    <ListItem key={text} disablePadding sx={{ display: 'block' ,}}>
      <Tooltip title={text} placement="left"  arrow>
        <ListItemButton
          onClick={() => navigateTo('/customer/dashboard/home')}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
            borderRadius: '8px',
            backgroundColor: location.pathname === '/dashboard/home' ? appbarcolor : 'transparent',
            '&:hover': {
              backgroundColor: appbarcolor,
              color: 'white',
              borderRadius: '8px',
              '& .MuiListItemIcon, & .MuiListItemText': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 40,
              justifyContent: 'center',
              marginLeft: 2,
              color: location.pathname === '/dashboard/home' ? 'white' : 'inherit',
            }}
          >
            <HomeIcon />
          </ListItemIcon>
          <ListItemText
            primary={text}
            sx={{
              opacity: open ? 1 : 0,
              color: location.pathname === '/dashboard/home' ? 'white' : 'inherit',
              ml: 1,
              '& .MuiTypography-root': {
                fontFamily: 'Poppins, sans-serif',  // Ensures the Typography inside ListItemText uses Poppins font
              },
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  ))}
</List>

  )
}




{
  role =='CUSTOMER' && (
<List>
  {['Parts'].map((text) => (
    <ListItem key={text} disablePadding sx={{ display: 'block' }}>
      <Tooltip title={text} placement="left"  arrow>
        <ListItemButton
          onClick={() => navigateTo('/customer/dashboard/Parts')}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
            borderRadius: '8px',
            backgroundColor: location.pathname === '/customer/dashboard/Parts' ? appbarcolor : 'transparent',
            '&:hover': {
              backgroundColor: appbarcolor,
              color: 'white',
              borderRadius: '8px',
              '& .MuiListItemIcon, & .MuiListItemText': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 40,
              justifyContent: 'center',
              marginLeft: 2,
              color: location.pathname === '/customer/dashboard/Parts' ? 'white' : 'inherit',
            }}
          >
            <HomeWorkIcon />
          </ListItemIcon>
          <ListItemText
            primary={text}
            sx={{
              opacity: open ? 1 : 0,
              color: location.pathname === '/dashboard/Parts' ? 'white' : 'inherit',
              ml: 1,
              '& .MuiTypography-root': {
                fontFamily: 'Poppins, sans-serif',  // Ensures the Typography inside ListItemText uses Poppins font
              },
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  ))}
</List>
  )
}





{
  role =='ADMIN' && (

    <List>
  {['USERS'].map((text) => (
    <ListItem key={text} disablePadding sx={{ display: 'block' }}>
      <Tooltip title={text} placement="left"  arrow>
        <ListItemButton
          onClick={() => navigateTo('/admin/dashboard/users')}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
            borderRadius: '8px',
            backgroundColor: location.pathname === '/admin/dashboard/users' ? appbarcolor : 'transparent',
            '&:hover': {
              backgroundColor: appbarcolor,
              color: 'white',
              borderRadius: '8px',
              '& .MuiListItemIcon, & .MuiListItemText': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 40,
              justifyContent: 'center',
              marginLeft: 2,
              color: location.pathname === '/admin/dashboard/users' ? 'white' : 'inherit',
            }}
          >
            <HomeWorkIcon />
          </ListItemIcon>
          <ListItemText
            primary={text}
            sx={{
              opacity: open ? 1 : 0,
              color: location.pathname === '/dashboard/users' ? 'white' : 'inherit',
              ml: 1,
              '& .MuiTypography-root': {
                fontFamily: 'Poppins, sans-serif',  // Ensures the Typography inside ListItemText uses Poppins font
              },
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  ))}
</List>
  )
}

{/* // Billing Item */}

{
  role == 'CUSTOMER' && (
<List>
  {['Billing'].map((text) => (
    <ListItem key={text} disablePadding sx={{ display: 'block' }}>
      <Tooltip title={text} placement="left"  arrow>
        <ListItemButton
          onClick={() => navigateTo('/customer/dashboard/Billing')}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
            borderRadius: '8px',
            backgroundColor: location.pathname === '/customer/dashboard/Billing' ? appbarcolor : 'transparent',
            '&:hover': {
              backgroundColor: appbarcolor,
              color: 'white',
              borderRadius: '8px',
              '& .MuiListItemIcon, & .MuiListItemText': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 40,
              justifyContent: 'center',
              marginLeft: 2,
              color: location.pathname === '/customer/dashboard/Billing' ? 'white' : 'inherit',
            }}
          >
            <AccountBalanceIcon />
          </ListItemIcon>
          <ListItemText
            primary={text}
            sx={{
              opacity: open ? 1 : 0,
              color: location.pathname === '/dashboard/Billing' ? 'white' : 'inherit',
              ml: 1,
              '& .MuiTypography-root': {
                fontFamily: 'Poppins, sans-serif',  // Ensures the Typography inside ListItemText uses Poppins font
              },
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  ))}
</List>
  )
}



{
  role == 'CUSTOMER' && (
<List>
  {['Draft Order'].map((text) => (
    <ListItem key={text} disablePadding sx={{ display: 'block' }}>
      <Tooltip title={text} placement="left"  arrow>
        <ListItemButton
          onClick={() => navigateTo('/customer/dashboard/draft-order')}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
            borderRadius: '8px',
            backgroundColor: location.pathname === '/customer/dashboard/draft-order' ? appbarcolor : 'transparent',
            '&:hover': {
              backgroundColor: appbarcolor,
              color: 'white',
              borderRadius: '8px',
              '& .MuiListItemIcon, & .MuiListItemText': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 40,
              justifyContent: 'center',
              marginLeft: 2,
              color: location.pathname === '/customer/dashboard/draft-order' ? 'white' : 'inherit',
            }}
          >
            <DraftsIcon />
          </ListItemIcon>
          <ListItemText
            primary={text}
            sx={{
              opacity: open ? 1 : 0,
              color: location.pathname === '/customer/dashboard/draft-order' ? 'white' : 'inherit',
              ml: 1,
              '& .MuiTypography-root': {
                fontFamily: 'Poppins, sans-serif',  // Ensures the Typography inside ListItemText uses Poppins font
              },
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  ))}
</List>
  )
}


{
  role == 'CUSTOMER' && (
<List>
  {['Brands'].map((text) => (
    <ListItem key={text} disablePadding sx={{ display: 'block' }}>
      <Tooltip title={text} placement="left"  arrow>
        <ListItemButton
          onClick={() => navigateTo('/customer/dashboard/Brands')}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
            borderRadius: '8px',
            backgroundColor: location.pathname === '/customer/dashboard/Brands' ? appbarcolor : 'transparent',
            '&:hover': {
              backgroundColor: appbarcolor,
              color: 'white',
              borderRadius: '8px',
              '& .MuiListItemIcon, & .MuiListItemText': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 40,
              justifyContent: 'center',
              marginLeft: 2,
              color: location.pathname === '/customer/dashboard/Brands' ? 'white' : 'inherit',
            }}
          >
            <ProductsIcon />
          </ListItemIcon>
          <ListItemText
            primary={text}
            sx={{
              opacity: open ? 1 : 0,
              color: location.pathname === '/customer/dashboard/Brands' ? 'white' : 'inherit',
              ml: 1,
              '& .MuiTypography-root': {
                fontFamily: 'Poppins, sans-serif',  // Ensures the Typography inside ListItemText uses Poppins font
              },
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  ))}
</List>
  )
}




      





<Divider />


<List>
  {['Logout'].map((text) => (
    <ListItem key={text} disablePadding sx={{ display: 'block' }}>
      <Tooltip title={text} placement="left"  arrow>
        <ListItemButton
          onClick={handleLogout}
          sx={{
            minHeight: 48,
            justifyContent: open ? 'initial' : 'center',
            px: 2.5,
            borderRadius: '8px',
            '&:hover': {
              backgroundColor: appbarcolor,
              color: 'white',
              borderRadius: '8px',
              '& .MuiListItemIcon, & .MuiListItemText': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: 40,
              justifyContent: 'center',
              marginLeft: 2,
              color: 'inherit',
            }}
          >
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText
            primary={text}
            sx={{
              opacity: open ? 1 : 0,
              color: 'inherit',
              ml: 1,
              '& .MuiTypography-root': {
                fontFamily: 'Poppins, sans-serif',  // Ensures the Typography inside ListItemText uses Poppins font
              },
            }}
          />
        </ListItemButton>
      </Tooltip>
    </ListItem>
  ))}
</List>




      </Drawer>
      <Box component="main" sx={{ flexGrow: 1, p: 2 }}>
        <DrawerHeader />
        <Outlet />
      </Box>
    </Box>
    <MailDrawer open={mailDrawerOpen} onClose={handleMailDrawerClose} />
    </>
  );
}