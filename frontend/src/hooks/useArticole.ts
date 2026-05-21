import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { articolService } from "../services";
import { Articol } from "../types";

/**
 * Custom hook to fetch all articole with server-side filtering and pagination
 */
export const useArticole = (
  statusFilter?: string, 
  genFilter?: string, 
  numeFilter?: string, 
  searchQuery?: string, 
  page?: number, 
  pageSize?: number
) => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const [articole, setArticole] = useState<Articol[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArticole = async () => {
    if (!authToken) return;
    
    try {
      setLoading(true);
      setError(null);
      const result = await articolService.getAllArticole(
        authToken, 
        statusFilter, 
        genFilter, 
        numeFilter, 
        searchQuery, 
        page, 
        pageSize
      );
      setArticole(result.data);
      setTotal(result.total);
    } catch (err: any) {
      const errorMessage = err.response?.data?.msg || "Eroare la incarcarea articolelor";
      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticole();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken, statusFilter, genFilter, numeFilter, searchQuery, page, pageSize]);

  return { articole, total, loading, error, refetch: fetchArticole };
};
