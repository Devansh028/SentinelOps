import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import notificationReducer from "./slices/notificationSlice";
import uiReducer from "./slices/uiSlice";
import incidentReducer from "./slices/incidentSlice";
import userReducer from "./slices/userSlice";
import teamReducer from "./slices/teamSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    notifications: notificationReducer,
    ui: uiReducer,
    incidents: incidentReducer,
    users: userReducer,
    teams: teamReducer
  }
});
