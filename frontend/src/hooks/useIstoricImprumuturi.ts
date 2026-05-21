import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { imprumutService } from "../services";
import { Imprumut } from "../types";

/**
 * Custom hook to fetch all loans (active and historical)
 */
export const useImprumuturi = () => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const [imprumuturi, setImprumuturi] = useState<Imprumut[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchImprumuturi = async () => {
    if (!authToken) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await imprumutService.getImprumuturi(authToken);
      setImprumuturi(data.data);
    } catch (err: any) {
      const errorMessage = err.response?.data?.msg || "Eroare la incarcarea imprumuturilor";
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImprumuturi();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  return { imprumuturi, loading, error, refetch: fetchImprumuturi };
};
