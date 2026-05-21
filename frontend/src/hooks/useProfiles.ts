import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { profilService } from "../services";
import { Profil } from "../types";

/**
 * Custom hook to fetch user profiles
 */
export const useProfiles = () => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const [profiles, setProfiles] = useState<Profil[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfiles = async () => {
    if (!authToken) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await profilService.getAllProfiles(authToken);
      setProfiles(data);
    } catch (err: any) {
      const errorMessage = err.response?.data?.msg || "Eroare la incarcarea profilurilor";
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  return { profiles, loading, error, refetch: fetchProfiles };
};
