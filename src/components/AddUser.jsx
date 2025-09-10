import React, { useState, useEffect } from "react";
import { 
  db, collection, onSnapshot, query, orderBy, doc, updateDoc, getDocs, deleteDoc 
} from "../Services/firebaseConfig"; 
import { useNavigate } from "react-router-dom"; 
import { Badge, IconButton } from "@mui/material"; 
import NotificationsIcon from "@mui/icons-material/Notifications"; 

export default function AddUser() {
  const [notificationCount, setNotificationCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const notificationsQuery = query(collection(db, "notifications"), orderBy("timestamp", "desc"));

    const unsubscribeNotifications = onSnapshot(notificationsQuery, (snapshot) => {
      let unreadCount = 0;
      let notificationsList = [];

      snapshot.docs.forEach((docSnapshot) => {
        const notification = { id: docSnapshot.id, ...docSnapshot.data() };
        if (!notification.seen) {
          unreadCount += 1;
        }
        notificationsList.push(notification);
      });

      setNotificationCount(unreadCount);
      setNotifications(notificationsList);
    });

    return () => unsubscribeNotifications();
  }, []);

  // ✅ Clicking the bell does NOT update notifications
  const handleBellClick = () => {
    console.log("Bell icon clicked, but notifications are not marked as seen.");
  };

  const navigateToPage = async (type) => {
    try {
      // Filter notifications to find the ones relevant to the clicked type
      const filteredNotifications = notifications.filter((notification) =>
        type === "contact"
          ? notification.message.includes("New contact")
          : notification.message.includes("New patient")
      );

      for (const notification of filteredNotifications) {
        const notificationRef = doc(db, "notifications", notification.id);

        // ✅ Mark as seen
        await updateDoc(notificationRef, { seen: true });

        // ✅ Delete only this specific notification
        await deleteDoc(notificationRef);
      }

      // ✅ Navigate only after marking & deleting the specific notifications
      navigate(type === "contact" ? "/contacts" : "/patients");
    } catch (error) {
      console.error("Error updating and deleting notifications:", error);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h2>Add User</h2>

      <div style={{ position: "relative", display: "inline-block" }}>
        <IconButton onClick={handleBellClick}>
          <Badge 
            badgeContent={notificationCount > 0 ? notificationCount : null} 
            color="error"
          >
            <NotificationsIcon style={{ fontSize: 30 }} />
          </Badge>
        </IconButton>
      </div>

      {notificationCount > 0 && (
        <div
          style={{
            marginTop: "10px",
            padding: "10px",
            border: "1px solid #ccc",
            backgroundColor: "#fffae6",
            borderRadius: "5px",
            cursor: "pointer",
          }}
          onClick={() => navigateToPage(
            notifications.some((n) => n.message.includes("New contact")) ? "contact" : "patient"
          )}
        >
          <h4>Notifications</h4>
          <ul>
            {notifications.some((n) => n.message.includes("New contact")) && (
              <li>1. You have a new contact.</li>
            )}
            {notifications.some((n) => n.message.includes("New patient")) && (
              <li>2. You have a new patient.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
