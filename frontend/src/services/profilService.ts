import axios from "../axiosConfig";
import { Profil } from "../types";

export const profilService = {
  /**
   * Fetch all user profiles
   */
  getAllProfiles: async (authToken: string): Promise<Profil[]> => {
    const response = await axios.get<Profil[]>("/api/profil", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.data;
  },

  /**
   * Search user profiles with a query string (min 2 characters)
   * Returns max 20 results, prioritized by relevance
   */
  searchProfils: async (authToken: string, query: string): Promise<Profil[]> => {
    const response = await axios.get<Profil[]>(`/api/profil?search=${encodeURIComponent(query)}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.data;
  },
};
