import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { getAllCartOfCustomer } from '../Services/Cart.Service';
import { setCartItems } from '../Redux/cartslice';

 export const CartInitialization = ({ userId }) => { 
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        const cartItems = await getAllCartOfCustomer(userId);
        if (cartItems.length > 0) {
          dispatch(setCartItems({ cartItems }));
        }
      } catch (error) {
        console.error("Error fetching cart items:", error);
      }
    };

    if (userId) {
      fetchCartItems();
    }
  }, [dispatch, userId]);

  return null; // This component doesn't render anything
};

export default CartInitialization;
