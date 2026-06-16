import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { complaintAPI } from '@/lib/api';

interface Complaint {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  priority: string;
  status: string;
  images: string[];
  latitude: number;
  longitude: number;
  address?: string;
  ward?: string;
  upvoteCount: number;
  createdAt: string;
  user?: { id: string; name: string; avatar?: string };
}

interface ComplaintState {
  complaints: Complaint[];
  currentComplaint: Complaint | null;
  mapData: Complaint[];
  loading: boolean;
  error: string | null;
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

const initialState: ComplaintState = {
  complaints: [],
  currentComplaint: null,
  mapData: [],
  loading: false,
  error: null,
  pagination: { total: 0, page: 1, limit: 10, totalPages: 0 },
};

export const fetchComplaints = createAsyncThunk(
  'complaints/fetchAll',
  async (params: object = {}, { rejectWithValue }) => {
    try {
      const { data } = await complaintAPI.getAll(params);
      return data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch');
    }
  }
);

export const fetchMapData = createAsyncThunk(
  'complaints/mapData',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await complaintAPI.getMapData();
      return data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message);
    }
  }
);

export const createComplaint = createAsyncThunk(
  'complaints/create',
  async (formData: FormData, { rejectWithValue }) => {
    try {
      const { data } = await complaintAPI.create(formData);
      return data.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || 'Failed to submit');
    }
  }
);

const complaintSlice = createSlice({
  name: 'complaints',
  initialState,
  reducers: {
    addComplaintFromSocket: (state, action: PayloadAction<Complaint>) => {
      state.complaints.unshift(action.payload);
      state.mapData.unshift(action.payload);
    },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchComplaints.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.loading = false;
        state.complaints = action.payload.data;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchComplaints.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMapData.fulfilled, (state, action) => {
        state.mapData = action.payload;
      })
      .addCase(createComplaint.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(createComplaint.fulfilled, (state, action) => {
        state.loading = false;
        state.complaints.unshift(action.payload);
      })
      .addCase(createComplaint.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { addComplaintFromSocket, clearError } = complaintSlice.actions;
export default complaintSlice.reducer;
