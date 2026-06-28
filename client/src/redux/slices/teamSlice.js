import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchTeams = createAsyncThunk(
  "teams/fetchTeams",
  async ({ page = 1, limit = 10, search = "" } = {}, { rejectWithValue }) => {
    try {
      const params = { page, limit };
      if (search) params.search = search;

      const response = await api.get("/teams", { params });
      return response.data.data; // Expected: { teams, pagination }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch teams");
    }
  }
);

export const fetchTeamById = createAsyncThunk(
  "teams/fetchTeamById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/teams/${id}`);
      return response.data.data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch team details");
    }
  }
);

export const createTeam = createAsyncThunk(
  "teams/createTeam",
  async (teamData, { rejectWithValue }) => {
    try {
      const response = await api.post("/teams", teamData);
      return response.data.data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create team");
    }
  }
);

export const updateTeam = createAsyncThunk(
  "teams/updateTeam",
  async ({ id, teamData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/teams/${id}`, teamData);
      return response.data.data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to update team");
    }
  }
);

export const deleteTeam = createAsyncThunk(
  "teams/deleteTeam",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/teams/${id}`);
      return response.data.data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to deactivate team");
    }
  }
);

export const addTeamMember = createAsyncThunk(
  "teams/addTeamMember",
  async ({ teamId, userId }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/teams/${teamId}/members`, { userId });
      return response.data.data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to add member to team");
    }
  }
);

export const removeTeamMember = createAsyncThunk(
  "teams/removeTeamMember",
  async ({ teamId, userId }, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/teams/${teamId}/members/${userId}`);
      return response.data.data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to remove member from team");
    }
  }
);

export const assignTeamLead = createAsyncThunk(
  "teams/assignTeamLead",
  async ({ teamId, leadId }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/teams/${teamId}/lead`, { teamLead: leadId });
      return response.data.data.team;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to assign team lead");
    }
  }
);

export const fetchTeamAnalytics = createAsyncThunk(
  "teams/fetchTeamAnalytics",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/analytics/teams");
      return response.data.data; // Expected: array of team analytics
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch team analytics");
    }
  }
);

const initialState = {
  teams: [],
  selectedTeam: null,
  analytics: [],
  loading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    pages: 1
  }
};

const teamSlice = createSlice({
  name: "teams",
  initialState,
  reducers: {
    setSelectedTeam(state, action) {
      state.selectedTeam = action.payload;
    },
    clearTeamError(state) {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch List
      .addCase(fetchTeams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeams.fulfilled, (state, action) => {
        state.loading = false;
        state.teams = action.payload.teams || [];
        state.pagination = action.payload.pagination || initialState.pagination;
      })
      .addCase(fetchTeams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Single
      .addCase(fetchTeamById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeamById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedTeam = action.payload;
      })
      .addCase(fetchTeamById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Analytics
      .addCase(fetchTeamAnalytics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeamAnalytics.fulfilled, (state, action) => {
        state.loading = false;
        state.analytics = action.payload || [];
      })
      .addCase(fetchTeamAnalytics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Team
      .addCase(createTeam.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createTeam.fulfilled, (state, action) => {
        state.loading = false;
        state.teams.unshift(action.payload);
      })
      .addCase(createTeam.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Mutations (Update, Delete, AddMember, RemoveMember, AssignLead)
      .addMatcher(
        (action) =>
          [
            updateTeam.fulfilled,
            deleteTeam.fulfilled,
            addTeamMember.fulfilled,
            removeTeamMember.fulfilled,
            assignTeamLead.fulfilled
          ].some((thunk) => action.type === thunk.type),
        (state, action) => {
          state.loading = false;
          const updated = action.payload;
          state.teams = state.teams.map((t) => (t._id === updated._id ? updated : t));
          if (state.selectedTeam && state.selectedTeam._id === updated._id) {
            state.selectedTeam = updated;
          }
        }
      )
      .addMatcher(
        (action) =>
          [
            updateTeam.pending,
            deleteTeam.pending,
            addTeamMember.pending,
            removeTeamMember.pending,
            assignTeamLead.pending
          ].some((thunk) => action.type === thunk.type),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      .addMatcher(
        (action) =>
          [
            updateTeam.rejected,
            deleteTeam.rejected,
            addTeamMember.rejected,
            removeTeamMember.rejected,
            assignTeamLead.rejected
          ].some((thunk) => action.type === thunk.type),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  }
});

export const { setSelectedTeam, clearTeamError } = teamSlice.actions;
export default teamSlice.reducer;
