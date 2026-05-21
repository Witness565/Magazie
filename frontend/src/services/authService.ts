import axios from "../axiosConfig";
import { LoginRequest, LoginResponse } from "../types";

export const authService = {
  /**
   * Login user with username and password
   */
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await axios.post<LoginResponse>("/api/auth/login", credentials);
    return response.data;
  },
};
