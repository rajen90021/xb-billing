import { Navigate, Outlet } from "react-router-dom";
import React from "react";
import { useSelector } from "react-redux";

const ProtectedRoutes = ({ allowedRoles })=>{

    const token = useSelector((state) => state.auth.token);
    const user = useSelector((state) => state.auth.user);
  
    if (!token) {
      return <Navigate to="/login" />;
    }
  
    if (allowedRoles.includes(user.role)) {
        return <Outlet />;
      }
  
      return <Navigate to="*" />;
  };

export default ProtectedRoutes;

