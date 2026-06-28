import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchUsers = createAsyncThunk(
  "users/fetchUsers",
  async ({ page = 1, limit = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const params = { page, limit };
      if (filters.search) params.search = filters.search;
      if (filters.role) params.role = filters.role;
      if (filters.isActive !== undefined && filters.isActive !== "") {
        params.isActive = filters.isActive;
      }

      const response = await api.get("/users", { params });
      return response.data.data; // Expected: { users, pagination }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch users");
    }
  }
);

export const fetchUserById = createAsyncThunk(
  "users/fetchUserById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/users/${id}`);
      return response.data.data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch user details");
    }
  }
);

export const createUser = createAsyncThunk(
  "users/createUser",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.post("/auth/register", userData);
      return response.data.data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create user");
    }
  }
);

export const updateUser = createAsyncThunk(
  "users/updateUser",
  async ({ id, userData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/users/${id}`, userData);
      return response.data.data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update user");
    }
  }
);

export const deactivateUser = createAsyncThunk(
  "users/deactivateUser",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/users/${id}`);
      return response.data.data.user;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to deactivate user");
    }
  }
);

const initialState = {
  users: [],
  selectedUser: null,
  loading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  },
  filters: {
    search: "",
    role: "",
    isActive: ""
  }
};

const userSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setUserFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetUserFilters(state) {
      state.filters = initialState.filters;
    },
    setSelectedUser(state, action) {
      state.selectedUser = action.payload;
    },
    clearUserError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload.users || [];
        state.pagination = action.payload.pagination || initialState.pagination;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Single
      .addCase(fetchUserById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedUser = action.payload;
      })
      .addCase(fetchUserById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create User
      .addCase(createUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users.unshift(action.payload);
      })
      .addCase(createUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Mutations (Update, Deactivate)
      .addMatcher(
        (action) =>
          [updateUser.fulfilled, deactivateUser.fulfilled].some(
            (thunk) => action.type === thunk.type
          ),
        (state, action) => {
          state.loading = false;
          const updated = action.payload;
          state.users = state.users.map((u) => (u._id === updated._id ? updated : u));
          if (state.selectedUser && state.selectedUser._id === updated._id) {
            state.selectedUser = updated;
          }
        }
      )
      .addMatcher(
        (action) =>
          [updateUser.pending, deactivateUser.pending].some(
            (thunk) => action.type === thunk.type
          ),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          [updateUser.rejected, deactivateUser.rejected].some(
            (thunk) => action.type === thunk.type
          ),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  }
});

export const { setUserFilters, resetUserFilters, setSelectedUser, clearUserError } = userSlice.actions;
export default userSlice.reducer;
