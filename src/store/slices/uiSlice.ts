import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UIState {
  searchQuery: string;
  selectedCategory: string | null;
  isLoading: boolean;
  theme: 'light' | 'dark';
}

const initialState: UIState = {
  searchQuery: '',
  selectedCategory: null,
  isLoading: false,
  theme: 'light',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<string | null>) => {
      state.selectedCategory = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setTheme: (state, action: PayloadAction<'light' | 'dark'>) => {
      state.theme = action.payload;
    },
  },
});

export const { setSearchQuery, setSelectedCategory, setLoading, setTheme } = uiSlice.actions;
export default uiSlice.reducer;
