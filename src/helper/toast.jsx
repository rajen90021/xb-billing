// utils/toast.js
import { toast } from "react-toastify";

export const showSuccessToast = (message) => {
    toast.success(message, {
        position: "top-center", // Set position here
        // autoClose: 3000, // Duration before the toast disappears
        // hideProgressBar: true, // Optionally hide the progress bar
        // closeOnClick: true,
        // pauseOnHover: true,
        // draggable: true,
        // theme: "colored", // Optional: Change the theme if needed
    });
};

export const showErrorToast = (message) => {
    toast.error(message,{

        position: "top-center",
    });
};
