import { create } from 'zustand';
import axios from 'axios';

const API = "http://15.235.85.18:8003";

const useAliasStore = create((set, get) => ({
  aliases: [],
  total: 0,
  isLoading: false,
  error: null,

  // 1. Fetch all aliases
  fetchAliases: async (page=1 , limit=10) => {
    set({ isLoading: true, error: null });
    try {
      // Replace with your actual FastAPI URL
      const response = await axios.get(API+"/alias/list", {
        params: {page, limit}
      });
      
      set({ 
        aliases: response.data.data, 
        total: response.data.total,
        isLoading: false,
        page: response.data.page,
        limit: response.data.limit
      });
    } catch (err) {
      set({ 
        error: err.response?.data?.detail || "Failed to fetch aliases", 
        isLoading: false 
      });
    }
  },

  // 2. Create a new alias (Integrated with your form)
  createAlias: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(API+'/alias/request', formData);
      
      // Refresh the list after successful creation
      await get().fetchAliases();
      
      set({ isLoading: false });
      return response.data; // Return data for the UI to show success
    } catch (err) {
      set({ 
        error: err.response?.data?.detail || "Creation failed", 
        isLoading: false 
      });
      throw err;
    }
  },

  // 3. Clear errors manually
  clearError: () => set({ error: null })
}));

export default useAliasStore;