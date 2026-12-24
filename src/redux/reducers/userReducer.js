import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import defaultAvatar from "../../assets/defaultProfile.jpg";
import Joi from "joi";
import { toast } from "react-toastify";
import { apiRequest } from "../../utils/api";

// Async thunk to update user info (name, username, email, phone)
export const updateUser = createAsyncThunk(
  "user/update",
  async (userInfo, { rejectWithValue }) => {
    try {
      const data = await apiRequest("/api/user", {
        method: "PUT",
        body: userInfo
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Async thunk to change user password
export const changePassword = createAsyncThunk(
  "user/changePassword",
  async ({ oldPassword, newPassword }, { rejectWithValue }) => {
    try {
      const data = await apiRequest("/api/user/change-password", {
        method: "PUT",
        body: { oldPassword, newPassword }
      });
      return data;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const userSchema = Joi.object({
  _id: Joi.string().required(),
  name: Joi.string().allow("").optional(),
  username: Joi.string().allow("").optional(),
  email: Joi.string().allow("").optional(),
  avatar: Joi.string().allow("").optional(),
  phone: Joi.string().allow("").optional(),
  createdAt: Joi.any().optional(),
  updatedAt: Joi.any().optional(),
  __v: Joi.number().optional()
}).unknown(true);

let storedUser = null;
try {
  storedUser = JSON.parse(localStorage.getItem("userInfo") || "null");
} catch {
  localStorage.removeItem("userInfo");
}

let initialState = {
  userInfo: storedUser
};

// Validate userInfo against schema and check avatar, set default if missing
// if (initialState.userInfo) {
//   const { error } = userSchema.validate(initialState.userInfo);
//   if (error) {
//     initialState.userInfo = null;
//     localStorage.removeItem("userInfo");
//   }
// }

// User slice
const userSlice = createSlice({
  name: "user",
  initialState: initialState,
  reducers: {
    login: (state, action) => {
      const { error } = userSchema.validate(action.payload);

      if (error) {
        state.userInfo = null;
        localStorage.removeItem("userInfo");
      } else {
        state.userInfo = action.payload;
        if (!state.userInfo.avatar || state.userInfo.avatar === "") {
          state.userInfo.avatar = defaultAvatar;
        }
        localStorage.setItem("userInfo", JSON.stringify(state.userInfo));
      }
    },
    logout: (state) => {
      state.userInfo = null;
      localStorage.removeItem("userInfo");
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateUser.fulfilled, (state, action) => {
        state.userInfo = action.payload.user;
        localStorage.setItem("userInfo", JSON.stringify(action.payload.user));
      })
      .addCase(updateUser.rejected, (_state, action) => {
        toast.error(action.payload || "Failed to update user");
      })
      .addCase(changePassword.fulfilled, () => {
        toast.success("Password changed successfully!");
      })
      .addCase(changePassword.rejected, (_state, action) => {
        toast.error(action.payload || "Failed to change password");
      });
  }
});

export const { login, logout } = userSlice.actions;

export default userSlice.reducer;
