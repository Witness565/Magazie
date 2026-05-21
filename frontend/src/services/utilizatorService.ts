import axios from "../axiosConfig";

export interface UtilizatorCuProfil {
  Id: number;
  NumeUtilizator: string;
  Rol: string;
  Nume: string;
  Prenume: string;
  Email: string;
  Telefon: string;
  TipUtilizator: string;
  NumarCostum: number;
}

export const utilizatorService = {
  getCurrentUser: async (authToken: string): Promise<UtilizatorCuProfil> => {
    const response = await axios.get<UtilizatorCuProfil>("/api/utilizator/me", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    return response.data;
  },

  getUsersWithProfiles: async (authToken: string, search: string = ""): Promise<UtilizatorCuProfil[]> => {
    const params = search ? { search } : {};
    const response = await axios.get<UtilizatorCuProfil[]>("/api/utilizator/with-profiles", {
      headers: { Authorization: `Bearer ${authToken}` },
      params,
    });
    return response.data;
  },

  createUser: async (
    authToken: string,
    data: {
      NumeUtilizator?: string;
      Parola?: string;
      Rol?: string;
      Nume: string;
      Prenume: string;
      Email: string;
      Telefon: string;
      TipUtilizator: string;
      NumarCostum: number;
      createUserAccount: boolean;
    }
  ): Promise<void> => {
    await axios.post("/api/utilizator", data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  updateUser: async (
    authToken: string,
    id: number,
    data: {
      NumeUtilizator: string;
      Rol: string;
      Nume: string;
      Prenume: string;
      Email: string;
      Telefon: string;
      TipUtilizator: string;
      NumarCostum: number;
    }
  ): Promise<void> => {
    await axios.put(`/api/utilizator/${id}`, data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  deleteUser: async (authToken: string, id: number): Promise<void> => {
    await axios.delete(`/api/utilizator/${id}`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  updateMyProfile: async (
    authToken: string,
    data: {
      Nume: string;
      Prenume: string;
      Email: string;
      Telefon: string;
    }
  ): Promise<void> => {
    await axios.put("/api/utilizator/me", data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },

  changeMyPassword: async (
    authToken: string,
    data: {
      currentPassword?: string;
      newPassword: string;
      forgotPassword: boolean;
    }
  ): Promise<void> => {
    await axios.put("/api/utilizator/me/password", data, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
  },
};
