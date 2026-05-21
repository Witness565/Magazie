import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { imprumutService } from "../services";
import { Imprumut } from "../types";

/**
 * Custom hook to fetch all loans (active and historical) with server-side pagination
 */
export const useImprumuturi = (
  activeTab?: number,
  searchQuery?: string,
  genFilter?: string,
  numeFilter?: string,
  page?: number,
  pageSize?: number
) => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const [imprumuturi, setImprumuturi] = useState<Imprumut[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchImprumuturi = async () => {
    if (!authToken) return;
    
    try {
      setLoading(true);
      setError(null);
      const result = await imprumutService.getImprumuturi(
        authToken,
        activeTab?.toString(),
        searchQuery,
        genFilter,
        numeFilter,
        page,
        pageSize
      );
      setImprumuturi(result.data);
      setTotal(result.total);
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
  }, [authToken, activeTab, searchQuery, genFilter, numeFilter, page, pageSize]);

  return { imprumuturi, total, loading, error, refetch: fetchImprumuturi };
};
