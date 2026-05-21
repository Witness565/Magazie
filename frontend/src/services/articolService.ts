import axios from "../axiosConfig";
import { Articol } from "../types";

export interface ArticolePaginatedResponse {
  data: Articol[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export const articolService = {
  /**
   * Fetch all articole from the warehouse with filters and pagination
   */
  getAllArticole: async (
    authToken: string,
    status?: string,
    gen?: string,
    nume?: string,
    search?: string,
    page?: number,
    pageSize?: number
  ): Promise<ArticolePaginatedResponse> => {
    const params: any = {};
    if (status && status !== "Toate") params.status = status;
    if (gen && gen !== "Toate") params.gen = gen;
    if (nume && nume !== "Toate") params.nume = nume;
    if (search && search.trim()) params.search = search;
    if (page) params.page = page;
    if (pageSize) params.pageSize = pageSize;
    
    const response = await axios.get<ArticolePaginatedResponse>("/api/articol", {
      headers: { Authorization: `Bearer ${authToken}` },
      params,
    });
    return response.data;
  },

  /**
   * Update an existing article
   */
  updateArticol: async (
    authToken: string,
    id: string,
    data: { Nume: string; Numar: number; Gen: string; Observatii?: string | null }
  ): Promise<void> => {
    await axios.put(`/api/articol/${id}`, data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  /**
   * Delete an article
   */
  deleteArticol: async (authToken: string, id: string): Promise<void> => {
    await axios.delete(`/api/articol/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  /**
   * Create a new article
   */
  createArticol: async (
    authToken: string,
    data: { Id: string; Nume: string; Numar: number; Gen: string; Observatii?: string | null }
  ): Promise<void> => {
    await axios.post("/api/articol", data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  /**
   * Get distinct article names for filtering
   */
  getDistinctNume: async (authToken: string): Promise<string[]> => {
    const response = await axios.get<string[]>("/api/articol/denumiri-articole", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.data;
  },
};
