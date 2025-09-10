import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Register from './auth/Register';
import Sidenavbar from './components/Sidenavbar';
import { PageNotFound } from './PageNotFound/PageNotFound';
import Home from './components/Home'; // Import your Home component
import ProtectedRoutes from './protectedRoute/ProctedRoute';
import Dashboard from './components/dasboard';
import { UserProfile } from './components/CustomerProfile/UserProfile';
import Billing from './components/billing';
import { Brands } from './components/Brand';
import Parts from './components/Parts';
import Users from './components/Users';
import AddUser from './components/AddUser';
import Applied from './components/Applied';
import Login from './auth/login';
import ForgotPassword from './auth/ForgotPassword';
import ResetPassword from './auth/ResetPassword';
import { useSelector } from 'react-redux';
import AddParts from './components/AddParts';
import { Cart } from './components/cartdetails/Cart';
import CustomerSubscriptions from './components/CustomerSubscriptions';
import DraftOrder from './components/DraftOrder/DraftOrder';


function App() {

  const token = useSelector((state) => state.auth.token); // Get token from Redux store
  const user = useSelector((state) => state.auth.user); // Get user details from Redux store
  const loggedin = useSelector((state)=>state.auth.isLoggedIn)  

  React.useEffect(() => {
    if (token && user) {
      document.title = user.organisationsName
      || 'Default Title';
      const favicon = document.querySelector("link[rel~='icon']");
      if (favicon) {
        favicon.href = user.logoImage || '/images/xetabotss.jpg';
      }
    }
  }, [token, user]);// Logs whenever token or user state changes

  return (
    
    <Router>
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
  
      {/* CUSTOMER Routes */}
      <Route element={<ProtectedRoutes allowedRoles={['CUSTOMER']} />}>
          <Route path="/customer/dashboard" element={<Sidenavbar />}>
            <Route index element={<Dashboard />} />
            <Route path="home" element={<Home />} />
            <Route path="user-profile" element={<UserProfile />} />
            <Route path="billing" element={<Billing />} />
            <Route path="draft-order" element={<DraftOrder />} />
            <Route path="add-user" element={<AddUser />} />
            


            <Route path="brands" element={<Brands />} />
            <Route path="subscriptions" element={<CustomerSubscriptions />} />
            <Route path="applied" element={<Applied />} />
            <Route path="add-part" element={<AddParts />} />
            <Route path="parts" element={<Parts />} />
            <Route path="cart" element={<Cart />} />
          </Route>
        </Route>
  
       {/* ADMIN Routes */}
       <Route element={<ProtectedRoutes allowedRoles={['ADMIN']} />}>
          <Route path="/admin/dashboard" element={<Sidenavbar />}>
            <Route index element={<Dashboard />} />
            <Route path="home" element={<Home />} />
            <Route path="user-profile" element={<UserProfile />} />
            <Route path="subscriptions" element={<CustomerSubscriptions />} />
            <Route path="users" element={<Users />} />
            <Route path="add-user" element={<AddUser />} />
          </Route>
        </Route>
  
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  </Router>
  
  );
}

export default App;
