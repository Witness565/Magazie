import { useState, useEffect } from "react";
import {
  Modal,
  Box,
  Typography,
  Button,
  Divider,
  TextField,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  CircularProgress,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { ArticolScanat } from "../../types";
import { decodeBarcode } from "../../utils/barcodeDecoder";
import { articolService } from "../../services";

interface ManualCodeEntryModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (articles: ArticolScanat[]) => void;
  authToken: string | null;
}

interface PendingArticle {
  code: string;
  article: ArticolScanat;
  error?: string;
}

export const ManualCodeEntryModal: React.FC<ManualCodeEntryModalProps> = ({
  open,
  onClose,
  onSave,
  authToken,
}) => {
  const [currentCode, setCurrentCode] = useState("");
  const [decodedPreview, setDecodedPreview] = useState<ArticolScanat | null>(null);
  const [pendingArticles, setPendingArticles] = useState<PendingArticle[]>([]);
  const [error, setError] = useState("");
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    if (!open) {
      // Reset on close
      setCurrentCode("");
      setDecodedPreview(null);
      setPendingArticles([]);
      setError("");
      setValidating(false);
    }
  }, [open]);

  // Auto-decode as user types
  useEffect(() => {
    setError("");
    
    if (currentCode.length === 0) {
      setDecodedPreview(null);
      return;
    }

    if (currentCode.length !== 8) {
      setDecodedPreview(null);
      return;
    }

    try {
      const decoded = decodeBarcode(currentCode.toUpperCase());
      
      if (!decoded.Nume || decoded.Numar === -1) {
        setError("Cod invalid - nu poate fi decodat");
        setDecodedPreview(null);
        return;
      }

      setDecodedPreview(decoded);
    } catch (err) {
      setError("Eroare la decodarea codului");
      setDecodedPreview(null);
    }
  }, [currentCode]);

  const handleAddArticle = () => {
    if (!decodedPreview) return;

    // Check for duplicates in pending list
    if (pendingArticles.some((p) => p.code === currentCode.toUpperCase())) {
      setError("Acest cod a fost deja adăugat");
      return;
    }

    setPendingArticles((prev) => [
      ...prev,
      {
        code: currentCode.toUpperCase(),
        article: decodedPreview,
      },
    ]);

    // Clear for next entry
    setCurrentCode("");
    setDecodedPreview(null);
    setError("");
  };

  const handleRemoveArticle = (code: string) => {
    setPendingArticles((prev) => prev.filter((p) => p.code !== code));
  };

  const handleDone = async () => {
    if (pendingArticles.length === 0) {
      onClose();
      return;
    }

    if (!authToken) {
      setError("Token de autentificare lipsește");
      return;
    }

    setValidating(true);
    setError("");

    try {
      // Validate all articles against the database
      const validationPromises = pendingArticles.map(async (pending) => {
        try {
          const response = await articolService.getAllArticole(
            authToken,
            undefined,
            undefined,
            undefined,
            pending.code,
            1,
            1
          );

          if (response.data.length === 0) {
            return {
              ...pending,
              error: "Articolul nu există în baza de date",
            };
          }

          // Verify the ID matches
          const foundArticle = response.data[0];
          if (foundArticle.Id !== pending.code) {
            return {
              ...pending,
              error: "Cod nevalidat - ID diferit",
            };
          }

          return pending;
        } catch (err: any) {
          return {
            ...pending,
            error: "Eroare la validare",
          };
        }
      });

      const validatedArticles = await Promise.all(validationPromises);

      // Check if any have errors
      const articlesWithErrors = validatedArticles.filter((a) => a.error);

      if (articlesWithErrors.length > 0) {
        // Update pending articles with errors
        setPendingArticles(validatedArticles);
        setError(
          `${articlesWithErrors.length} articol(e) invalid(e). Verificați erorile și ștergeți articolele problematice.`
        );
        setValidating(false);
        return;
      }

      // All valid - return articles to parent
      const validArticles = validatedArticles.map((v) => v.article);
      onSave(validArticles);
      onClose();
    } catch (err: any) {
      console.error("Error validating articles:", err);
      setError("Eroare la validarea articolelor");
    } finally {
      setValidating(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && decodedPreview && !error) {
      handleAddArticle();
    }
  };

  return (
    <Modal open={open} onClose={validating ? undefined : onClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: "95%", sm: 700 },
          maxWidth: { xs: "100%", sm: 700 },
          maxHeight: { xs: "95vh", sm: "90vh" },
          bgcolor: "background.paper",
          boxShadow: 24,
          p: { xs: 2, sm: 4 },
          borderRadius: 2,
          overflow: "auto",
        }}
      >
        <Typography variant="h5" component="h2" gutterBottom>
          Adaugă Cod Manual
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Box sx={{ mb: 3 }}>
          <TextField
            label="Cod Articol"
            value={currentCode}
            onChange={(e) => setCurrentCode(e.target.value)}
            onKeyPress={handleKeyPress}
            fullWidth
            placeholder="Ex: 1RES0100"
            inputProps={{ maxLength: 8 }}
            disabled={validating}
            helperText="Introduceți 8 caractere"
            error={!!error}
          />

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}

          {decodedPreview && !error && (
            <Box sx={{ mt: 2 }}>
              <Alert severity="success">
                <Typography variant="body2">
                  <strong>Nume:</strong> {decodedPreview.Nume}
                </Typography>
                <Typography variant="body2">
                  <strong>Număr:</strong> {decodedPreview.Numar}
                </Typography>
                <Typography variant="body2">
                  <strong>Gen:</strong> {decodedPreview.Gen}
                </Typography>
                <Typography variant="body2">
                  <strong>Tip Costum:</strong> {decodedPreview.TipCostum}
                </Typography>
              </Alert>
            </Box>
          )}

          <Box sx={{ mt: 2, display: "flex", gap: 2 }}>
            <Button
              variant="contained"
              onClick={handleAddArticle}
              disabled={!decodedPreview || !!error || validating}
              fullWidth
            >
              Adaugă & Continuă
            </Button>
          </Box>
        </Box>

        {pendingArticles.length > 0 && (
          <>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Articole Adăugate ({pendingArticles.length})
            </Typography>

            <TableContainer component={Paper} sx={{ mb: 3 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>
                      <strong>Cod</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Nume</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Număr</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Gen</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Tip Costum</strong>
                    </TableCell>
                    <TableCell align="center">
                      <strong>Acțiuni</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {pendingArticles.map((pending) => (
                    <TableRow
                      key={pending.code}
                      sx={{
                        backgroundColor: pending.error ? "#ffe6e6" : "inherit",
                      }}
                    >
                      <TableCell>{pending.code}</TableCell>
                      <TableCell>{pending.article.Nume}</TableCell>
                      <TableCell>{pending.article.Numar}</TableCell>
                      <TableCell>{pending.article.Gen}</TableCell>
                      <TableCell>{pending.article.TipCostum}</TableCell>
                      <TableCell align="center">
                        {pending.error ? (
                          <Box>
                            <Typography variant="caption" color="error">
                              {pending.error}
                            </Typography>
                            <IconButton
                              size="small"
                              onClick={() => handleRemoveArticle(pending.code)}
                              color="error"
                              disabled={validating}
                            >
                              <DeleteIcon fontSize="small" />
                            </IconButton>
                          </Box>
                        ) : (
                          <IconButton
                            size="small"
                            onClick={() => handleRemoveArticle(pending.code)}
                            color="error"
                            disabled={validating}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </>
        )}

        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
          <Button variant="outlined" onClick={onClose} disabled={validating}>
            Anulează
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={handleDone}
            disabled={validating}
          >
            {validating ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} color="inherit" />
                Validare...
              </>
            ) : (
              "Finalizează"
            )}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};
