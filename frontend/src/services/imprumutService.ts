import axios from "../axiosConfig";
import { Imprumut, CreateImprumutRequest, ArticolValidation, PredareArticolValidation, CreatePredareRequest } from "../types";

export const imprumutService = {
  /**
   * Fetch all loans (active and historical) with server-side pagination
   */
  getImprumuturi: async (
    authToken: string,
    activeTab?: string,
    search?: string,
    genFilter?: string,
    numeFilter?: string,
    page?: number,
    pageSize?: number
  ): Promise<{ data: Imprumut[]; total: number; page: number; pageSize: number; totalPages: number }> => {
    const params = new URLSearchParams();
    if (activeTab !== undefined) params.append('activeTab', activeTab);
    if (search) params.append('search', search);
    if (genFilter) params.append('genFilter', genFilter);
    if (numeFilter) params.append('numeFilter', numeFilter);
    if (page !== undefined) params.append('page', page.toString());
    if (pageSize !== undefined) params.append('pageSize', pageSize.toString());

    const response = await axios.get("/api/imprumut/imprumuturi", {
      headers: { Authorization: `Bearer ${authToken}` },
      params: params,
    });
    return response.data;
  },

  /**
   * Fetch current user's loans (active and historical) with server-side pagination
   */
  getMyImprumuturi: async (
    authToken: string,
    activeTab?: string,
    search?: string,
    page?: number,
    pageSize?: number
  ): Promise<{ data: Imprumut[]; total: number; page: number; pageSize: number; totalPages: number }> => {
    const params = new URLSearchParams();
    if (activeTab !== undefined) params.append('activeTab', activeTab);
    if (search) params.append('search', search);
    if (page !== undefined) params.append('page', page.toString());
    if (pageSize !== undefined) params.append('pageSize', pageSize.toString());

    const response = await axios.get("/api/imprumut/me", {
      headers: { Authorization: `Bearer ${authToken}` },
      params: params,
    });
    return response.data;
  },

  /**
   * Create a new loan
   */
  createImprumut: async (
    authToken: string,
    data: CreateImprumutRequest
  ): Promise<void> => {
    await axios.post("/api/imprumut/imprumuta", data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  /**
   * Validate articles before creating a loan
   */
  validateArticole: async (
    authToken: string,
    articoleIds: string[]
  ): Promise<ArticolValidation[]> => {
    const response = await axios.post<ArticolValidation[]>(
      "/api/imprumut/validate",
      { articoleIds },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    return response.data;
  },

  /**
   * Validate articles before returning (checks borrower info)
   */
  validateReturns: async (
    authToken: string,
    articoleIds: string[]
  ): Promise<PredareArticolValidation[]> => {
    const response = await axios.post<PredareArticolValidation[]>(
      "/api/predare/validate",
      { articoleIds },
      {
        headers: { Authorization: `Bearer ${authToken}` },
      }
    );
    return response.data;
  },

  /**
   * Process costume returns (normal returns + audit items)
   */
  returnArticles: async (
    authToken: string,
    data: CreatePredareRequest
  ): Promise<void> => {
    await axios.post("/api/predare/preda", data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  /**
   * Get active loans for a specific user
   */
  getActiveLoansForUser: async (authToken: string, profilId: number) => {
    const response = await axios.get(`/api/imprumut/active-by-user/${profilId}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.data;
  },

  /**
   * Transfer all active loans from one user to another
   */
  transferImprumuturi: async (authToken: string, fromProfilId: number, toProfilId: number, articleIds?: number[]) => {
    const response = await axios.post(
      '/api/imprumut/transfer',
      { fromProfilId, toProfilId, articleIds },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    return response.data;
  },

  /**
   * Get distinct article names from loans
   */
  getDistinctNumeFromImprumuturi: async (authToken: string): Promise<string[]> => {
    const response = await axios.get("/api/imprumut/distinct-nume", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.data;
  },
};
