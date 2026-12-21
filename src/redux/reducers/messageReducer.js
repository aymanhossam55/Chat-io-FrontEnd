import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { toast } from "react-toastify";
import { apiRequest } from "../../utils/api";

// Thunk for fetching messages for a selected chat
export const fetchMessages = createAsyncThunk(
  "messages/fetchMessages",
  async (chatId) => {
    const data = await apiRequest(`/api/message/${encodeURIComponent(chatId)}`);
    return data.data; // Return the fetched messages
  }
);

const messageSlice = createSlice({
  name: "messages",
  initialState: {
    messages: [],
    loading: false
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload); // Add a new message to state
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        toast.error(action.error.message);
      });
  }
});

export const { addMessage } = messageSlice.actions;
export default messageSlice.reducer;
