import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchIncidents = createAsyncThunk(
  "incidents/fetchIncidents",
  async ({ page = 1, limit = 10, filters = {} }, { rejectWithValue }) => {
    try {
      const params = { page, limit };
      if (filters.severity) params.severity = filters.severity;
      if (filters.status) params.status = filters.status;
      if (filters.team) params.team = filters.team;
      if (filters.assignedTo) params.assignedTo = filters.assignedTo;
      if (filters.search) params.search = filters.search;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;

      const response = await api.get("/incidents", { params });
      return response.data.data; // Expected: { incidents, pagination }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch incidents");
    }
  }
);

export const fetchIncidentById = createAsyncThunk(
  "incidents/fetchIncidentById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/incidents/${id}`);
      return response.data.data.incident;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch incident details");
    }
  }
);

export const createIncident = createAsyncThunk(
  "incidents/createIncident",
  async (incidentData, { rejectWithValue }) => {
    try {
      const response = await api.post("/incidents", incidentData);
      return response.data.data.incident;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create incident");
    }
  }
);

export const assignIncident = createAsyncThunk(
  "incidents/assignIncident",
  async ({ id, assignedTo }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/incidents/${id}/assign`, { assignedTo });
      return response.data.data.incident;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to assign incident");
    }
  }
);

export const acknowledgeIncident = createAsyncThunk(
  "incidents/acknowledgeIncident",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/incidents/${id}/acknowledge`);
      return response.data.data.incident;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to acknowledge incident");
    }
  }
);

export const investigateIncident = createAsyncThunk(
  "incidents/investigateIncident",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/incidents/${id}/investigate`);
      return response.data.data.incident;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to start investigation");
    }
  }
);

export const resolveIncident = createAsyncThunk(
  "incidents/resolveIncident",
  async ({ id, resolutionNotes }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/incidents/${id}/resolve`, { resolutionNotes });
      return response.data.data.incident;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to resolve incident");
    }
  }
);

export const closeIncident = createAsyncThunk(
  "incidents/closeIncident",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.put(`/incidents/${id}/close`);
      return response.data.data.incident;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to close incident");
    }
  }
);

const initialState = {
  incidents: [],
  selectedIncident: null,
  loading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  },
  filters: {
    severity: "",
    status: "",
    team: "",
    assignedTo: "",
    search: "",
    startDate: "",
    endDate: ""
  }
};

const incidentSlice = createSlice({
  name: "incidents",
  initialState,
  reducers: {
    setFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = initialState.filters;
    },
    setSelectedIncident(state, action) {
      state.selectedIncident = action.payload;
    },
    clearIncidentError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchIncidents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncidents.fulfilled, (state, action) => {
        state.loading = false;
        state.incidents = action.payload.incidents || [];
        state.pagination = action.payload.pagination || initialState.pagination;
      })
      .addCase(fetchIncidents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Single
      .addCase(fetchIncidentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncidentById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedIncident = action.payload;
      })
      .addCase(fetchIncidentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Incident
      .addCase(createIncident.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createIncident.fulfilled, (state, action) => {
        state.loading = false;
        state.incidents.unshift(action.payload);
      })
      .addCase(createIncident.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Mutations (Assign, Acknowledge, Investigate, Resolve, Close)
      .addMatcher(
        (action) =>
          [
            assignIncident.fulfilled,
            acknowledgeIncident.fulfilled,
            investigateIncident.fulfilled,
            resolveIncident.fulfilled,
            closeIncident.fulfilled
          ].some((thunk) => action.type === thunk.type),
        (state, action) => {
          state.loading = false;
          const updated = action.payload;
          state.incidents = state.incidents.map((inc) =>
            inc._id === updated._id ? updated : inc
          );
          if (state.selectedIncident && state.selectedIncident._id === updated._id) {
            state.selectedIncident = updated;
          }
        }
      )
      .addMatcher(
        (action) =>
          [
            assignIncident.pending,
            acknowledgeIncident.pending,
            investigateIncident.pending,
            resolveIncident.pending,
            closeIncident.pending
          ].some((thunk) => action.type === thunk.type),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          [
            assignIncident.rejected,
            acknowledgeIncident.rejected,
            investigateIncident.rejected,
            resolveIncident.rejected,
            closeIncident.rejected
          ].some((thunk) => action.type === thunk.type),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  }
});

export const { setFilters, resetFilters, setSelectedIncident, clearIncidentError } = incidentSlice.actions;
export default incidentSlice.reducer;
