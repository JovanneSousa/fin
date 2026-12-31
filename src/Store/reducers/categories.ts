import {
  createSlice,
  createAsyncThunk,
  type PayloadAction,
} from "@reduxjs/toolkit";
import api from "../../Services/api";
import axios from "axios";
import type { ResponsePayload } from "./transactions";
import type { IconType } from "../../components/Icone";
import type { CategoriaFormData } from "../../validations/categoriaSchema";
import { logarUsuario, logout } from "./auth";
import { TransactionType } from "../../Utils/Enums/Transacao";

export type CategoriaUpdatePayload = Partial<CategoriaFormData>;

export interface ErrorResponse {
  success: boolean;
  errors: string[];
}

export interface Icone {
  id: string;
  name: string;
  url: IconType;
}

export interface Cor {
  id: string;
  url: string;
}

export interface Category {
  id: string;
  name: string;
  type: number;
  color: Cor;
  colorId: string;
  icon: Icone;
  iconId: string;
  isDefault?: boolean;
  allocationBucket?: number | null;
}

interface CategoriesState {
  items: {
    receita: Category[];
    despesa: Category[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
  };

  itemById: {
    item: Category | null;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
  };

  icone: {
    item: Icone[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
  };

  cores: {
    item: Cor[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
  };

  create: {
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
    success: string | null;
  };

  loadingDelete: boolean;
  errorDelete: string | null;
  successDelete: string | null;

  update: {
    status: "idle" | "loading" | "succeeded" | "failed";
    error: string | null;
    success: string | null;
  };
}

export const initialState: CategoriesState = {
  items: {
    receita: [] as Category[],
    despesa: [] as Category[],
    status: "idle",
    error: null,
  },
  icone: {
    item: [],
    status: "idle",
    error: null,
  },

  cores: {
    item: [],
    status: "idle",
    error: null,
  },

  itemById: {
    item: null,
    status: "idle",
    error: null,
  },

  create: {
    status: "idle",
    error: null,
    success: null,
  },

  loadingDelete: false,
  errorDelete: null as string | null,
  successDelete: null as string | null,

  update: {
    status: "idle",
    error: null,
    success: null,
  },
};

export const getIcones = createAsyncThunk<
  ResponsePayload<Icone[]>,
  void,
  { rejectValue: string }
>("icones/fetch", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<ResponsePayload<Icone[]>>(
      "api/categories/icons",
    );

    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const erro = err.response?.data.errors;
      if (erro) return rejectWithValue(erro[0]);
    }
    return rejectWithValue("Houve um erro ao buscar os icones");
  }
});

export const updateCategoria = createAsyncThunk<
  ResponsePayload<Category>,
  { categoria: CategoriaUpdatePayload; id: string },
  { rejectValue: string }
>("updateCategories", async ({ categoria, id }, { rejectWithValue }) => {
  try {
    const response = await api.put<ResponsePayload<Category>>(
      `api/categories/${id}`,
      categoria,
    );
    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const erro = err.response?.data.errors;
      if (erro) return rejectWithValue(erro[0]);
    }
    return rejectWithValue("Falha ao atualizar categoria");
  }
});

export const getCores = createAsyncThunk<
  ResponsePayload<Cor[]>,
  void,
  { rejectValue: string }
>("cores/fetch", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<ResponsePayload<Cor[]>>(
      "api/categories/colors",
    );

    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const erro = err.response?.data.errors;
      if (erro) return rejectWithValue(erro[0]);
    }
    return rejectWithValue("Houve um erro ao buscar as cores");
  }
});

export const getCategories = createAsyncThunk<
  ResponsePayload<Category[]>,
  void,
  { rejectValue: string }
>("categories/fetch", async (_, { rejectWithValue }) => {
  try {
    const response = await api.get<ResponsePayload<Category[]>>(
      "api/categories",
    );

    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const erro = err.response?.data.errors;
      if (erro) return rejectWithValue(erro[0]);
    }
    return rejectWithValue("Houve um erro ao buscar as categorias!");
  }
});

export const getCategorieById = createAsyncThunk<
  ResponsePayload<Category>,
  string,
  { rejectValue: string }
>("categoriesById/fetch", async (id, { rejectWithValue }) => {
  try {
    const response = await api.get<ResponsePayload<Category>>(
      `api/categories/${id}`,
    );

    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const erro = err.response?.data.errors;
      if (erro) return rejectWithValue(erro[0]);
    }
    return rejectWithValue("Houve um erro ao buscar a categoria!");
  }
});

export const postCategories = createAsyncThunk<
  ResponsePayload<Category>,
  CategoriaFormData,
  { rejectValue: string }
>("categories/post", async (categoria, { rejectWithValue }) => {
  try {
    const response = await api.post<ResponsePayload<Category>>(
      "api/categories",
      categoria,
    );

    return response.data;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors;
      if (data) return rejectWithValue(data[0]);
    }
    return rejectWithValue("Erro inesperado ao adicionar categoria");
  }
});

export const deleteCategories = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("categories/delete", async (id, { rejectWithValue }) => {
  try {
    await api.delete<ResponsePayload<string>>(`api/categories/${id}`);

    return id;
  } catch (err: unknown) {
    if (axios.isAxiosError<ErrorResponse>(err)) {
      const data = err.response?.data.errors;
      if (data) return rejectWithValue(data[0]);
    }
    return rejectWithValue("Erro inesperado ao deletar a categoria!");
  }
});

const categoriesSlice = createSlice({
  name: "categories",
  initialState,
  reducers: {
    limpaCores(state) {
      state.cores = initialState.cores;
    },
    limpaIcone(state) {
      state.icone = initialState.icone;
    },
    limpaUpdate(state) {
      state.update = initialState.update;
    },
    limpaCreate(state) {
      state.create = initialState.create;
    },
    limpaDelete(state) {
      state.successDelete = initialState.successDelete;
      state.errorDelete = initialState.errorDelete;
      state.loadingDelete = initialState.loadingDelete;
    },
    limpaFetchId(state) {
      state.itemById = initialState.itemById;
    },
    clearError(state) {
      state.items.status = "idle";
      state.items.error = null;

      state.icone.status = "idle";
      state.icone.error = null;

      state.cores.status = "idle";
      state.cores.error = null;

      state.itemById.status = "idle";
      state.itemById.error = null;

      state.create.status = "idle";
      state.create.error = null;

      state.errorDelete = null;
      state.loadingDelete = false;

      state.update.status = "idle";
      state.update.error = null;
    },
    clearSuccess(state) {
      state.items.status = "idle";
      state.icone.status = "idle";

      state.cores.status = "idle";

      state.itemById.status = "idle";
      state.successDelete = null;
      state.create.success = null;

      state.update.status = "idle";
      state.update.success = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logarUsuario.fulfilled, () => initialState)
      .addCase(logout, () => initialState)
      .addCase(getCategories.pending, (state) => {
        state.items.status = "loading";
        state.items.error = null;
      })
      .addCase(
        getCategories.fulfilled,
        (state, action: PayloadAction<ResponsePayload<Category[]>>) => {
          state.items.receita = action.payload.data.filter(
            (c) => c.type === TransactionType.Renda,
          );
          state.items.despesa = action.payload.data.filter(
            (c) => c.type === TransactionType.Despesa,
            );
          state.items.status = "succeeded";
        },
      )
      .addCase(getCategories.rejected, (state, action) => {
        state.items.error = action.payload || "Erro ao carregar categorias";
        state.items.status = "failed";
      })

      .addCase(postCategories.pending, (state) => {
        state.create.status = "loading";
        state.create.error = null;
      })
      .addCase(postCategories.fulfilled, (state, action) => {
        state.create.status = "succeeded";

        const categoria = action.payload.data;
        if (!categoria) return;

        const enviados = action.meta.arg;
        const iconId = categoria.iconId || enviados.iconId;
        const colorId = categoria.colorId || enviados.colorId;
        const iconeHidratado =
          state.icone.item.find((i) => i.id === iconId) ?? categoria.icon;
        const corHidratada =
          state.cores.item.find((c) => c.id === colorId) ?? categoria.color;

        const novaCategoria: Category = {
          ...categoria,
          type: Number(categoria.type ?? enviados.type),
          iconId,
          colorId,
          icon: iconeHidratado,
          color: corHidratada,
        };

        const isReceita = novaCategoria.type === TransactionType.Renda;
        (isReceita ? state.items.receita : state.items.despesa).push(
          novaCategoria,
        );
        state.create.success = "Categoria adicionada com sucesso!";
      })
      .addCase(postCategories.rejected, (state, action) => {
        state.create.status = "failed";
        state.create.error = action.payload || "Erro ao adicionar categoria";
      })

      .addCase(deleteCategories.pending, (state) => {
        state.loadingDelete = true;
        state.errorDelete = null;
      })
      .addCase(deleteCategories.rejected, (state, action) => {
        state.loadingDelete = false;
        state.errorDelete =
          (action.payload as string) || "Erro ao deletar essa categoria";
      })
      .addCase(
        deleteCategories.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.loadingDelete = false;
          state.items.receita = state.items.receita.filter(
            (c) => c.id !== action.payload,
          );
          state.items.despesa = state.items.despesa.filter(
            (c) => c.id !== action.payload,
          );
          state.successDelete =
            state.successDelete || "Categoria deletada com sucesso";
        },
      )

      .addCase(getIcones.pending, (state) => {
        state.icone.error = null;
        state.icone.status = "loading";
      })
      .addCase(getIcones.rejected, (state, action) => {
        state.icone.error = action.payload || "Erro ao buscar icones";
        state.icone.status = "failed";
      })
      .addCase(getIcones.fulfilled, (state, action) => {
        state.icone.item = action.payload.data;
        state.icone.status = "succeeded";
        state.icone.error = null;
      })

      .addCase(getCores.pending, (state) => {
        state.cores.error = null;
        state.cores.status = "loading";
      })
      .addCase(getCores.rejected, (state, action) => {
        state.cores.error = action.payload || "Erro ao buscar cores";
        state.cores.status = "failed";
      })
      .addCase(getCores.fulfilled, (state, action) => {
        state.cores.item = action.payload.data;
        state.cores.status = "succeeded";
        state.cores.error = null;
      })

      .addCase(getCategorieById.pending, (state) => {
        state.itemById.status = "loading";
        state.itemById.error = null;
      })
      .addCase(getCategorieById.rejected, (state, action) => {
        state.itemById.error = action.payload || "Erro ao buscar categoria";
        state.itemById.status = "failed";
      })
      .addCase(getCategorieById.fulfilled, (state, action) => {
        state.itemById.status = "succeeded";
        state.itemById.item = action.payload.data;
        state.itemById.error = null;
      })

      .addCase(updateCategoria.pending, (state) => {
        state.update.status = "loading";
        state.update.error = null;
        state.update.success = null;
      })
      .addCase(updateCategoria.rejected, (state, action) => {
        state.update.status = "failed";
        state.update.error = action.payload || "Erro ao atualizar categoria";
        state.update.success = null;
      })
      .addCase(updateCategoria.fulfilled, (state, action) => {
        const { id, categoria: enviados } = action.meta.arg;
        const retornado = action.payload.data;
        const existente =
          state.items.receita.find((c) => c.id === id) ??
          state.items.despesa.find((c) => c.id === id) ??
          (state.itemById.item?.id === id ? state.itemById.item : undefined);

        if (existente || retornado) {
          const base = (retornado ?? existente)!;
          const novoTipo =
            enviados.type !== undefined ? Number(enviados.type) : base.type;
          const novoIcone =
            (enviados.iconId
              ? state.icone.item.find((i) => i.id === enviados.iconId)
              : undefined) ??
            retornado?.icon ??
            existente?.icon;
          const novaCor =
            (enviados.colorId
              ? state.cores.item.find((c) => c.id === enviados.colorId)
              : undefined) ??
            retornado?.color ??
            existente?.color;

          const atualizada: Category = {
            ...base,
            id,
            name: enviados.name ?? base.name,
            type: novoTipo,
            iconId: enviados.iconId ?? base.iconId,
            colorId: enviados.colorId ?? base.colorId,
            allocationBucket:
              retornado?.allocationBucket !== undefined
                ? retornado.allocationBucket
                : enviados.clearAllocationBucket
                  ? null
                  : (enviados.allocationBucket ?? base.allocationBucket),
            isDefault: base.isDefault ?? existente?.isDefault,
            icon: novoIcone!,
            color: novaCor!,
          };

          const eraReceita = existente?.type === TransactionType.Renda;
          const ehReceita = novoTipo === TransactionType.Renda;

          if (existente && eraReceita === ehReceita) {
            const listaAlvo = ehReceita ? "receita" : "despesa";
            state.items[listaAlvo] = state.items[listaAlvo].map((c) =>
              c.id === id ? atualizada : c,
            );
          } else {
            state.items.receita = state.items.receita.filter(
              (c) => c.id !== id,
            );
            state.items.despesa = state.items.despesa.filter(
              (c) => c.id !== id,
            );
            (ehReceita ? state.items.receita : state.items.despesa).push(
              atualizada,
            );
          }

          if (state.itemById.item?.id === id) {
            state.itemById.item = atualizada;
          }
        }

        state.update.status = "succeeded";
        state.update.error = null;
        state.update.success = "Categoria atualizada com sucesso";
      });
  },
});

export const {
  clearError,
  clearSuccess,
  limpaCores,
  limpaCreate,
  limpaDelete,
  limpaFetchId,
  limpaIcone,
  limpaUpdate,
} = categoriesSlice.actions;
export default categoriesSlice.reducer;
