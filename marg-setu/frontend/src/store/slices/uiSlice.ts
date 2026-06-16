import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  toast: { message: string; type: 'success' | 'error' | 'info' | 'warning' } | null;
}

const initialState: UIState = {
  sidebarOpen: false,
  theme: 'dark',
  toast: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen: (state, action: PayloadAction<boolean>) => { state.sidebarOpen = action.payload; },
    setTheme: (state, action: PayloadAction<'light' | 'dark' | 'system'>) => { state.theme = action.payload; },
    showToast: (state, action: PayloadAction<UIState['toast']>) => { state.toast = action.payload; },
    clearToast: (state) => { state.toast = null; },
  },
});

export const { toggleSidebar, setSidebarOpen, setTheme, showToast, clearToast } = uiSlice.actions;
export default uiSlice.reducer;
