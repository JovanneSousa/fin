import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../../Services/api";
import type { ErrorResponse } from "./categories";
import { logout } from "./auth";

export interface TagItem {
  id: string;
  name: string;
  corId?: string | null;
  colorHex?: string | null;
}

export interface CreateTagPayload {
  name: string;
  corId?: string | null;
}

interface TagsState {
  items: TagItem[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: TagsState = {
  items: [],
  status: "idle",
  error: null,
};

export const fetchTags = createAsyncThunk<TagItem[], string | undefined, { rejectValue: string }>(
  "tags/fetchAll",
  async (search, { rejectWithValue }) => {
    try {
      const response = await api.get<{ success: boolean; data: TagItem[] }>("api/tags", {
        params: search ? { q: search } : undefined,
      });
      return response.data.data ?? [];
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao carregar tags");
      }
      return rejectWithValue("Erro ao carregar tags");
    }
  },
);

export const createTag = createAsyncThunk<TagItem, CreateTagPayload, { rejectValue: string }>(
  "tags/create",
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post<{ success: boolean; data: TagItem }>("api/tags", payload);
      return response.data.data;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao criar tag");
      }
      return rejectWithValue("Erro ao criar tag");
    }
  },
);

export const deleteTag = createAsyncThunk<string, string, { rejectValue: string }>(
  "tags/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`api/tags/${id}`);
      return id;
    } catch (error) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        return rejectWithValue(error.response?.data?.errors?.[0] ?? "Erro ao excluir tag");
      }
      return rejectWithValue("Erro ao excluir tag");
    }
  },
);

const tagsSlice = createSlice({
  name: "tags",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTags.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTags.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchTags.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Erro ao carregar tags";
      })
      .addCase(createTag.fulfilled, (state, action) => {
        if (!state.items.some((t) => t.id === action.payload.id)) {
          state.items.push(action.payload);
          state.items.sort((a, b) => a.name.localeCompare(b.name));
        }
      })
      .addCase(deleteTag.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      })
      .addCase(logout, () => initialState);
  },
});

export default tagsSlice.reducer;
