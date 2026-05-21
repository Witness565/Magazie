import React, { useState, useContext, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Paper,
  Divider,
  CircularProgress,
  Checkbox,
  FormControlLabel,
  Alert,
  Autocomplete,
  TextField,
  Stepper,
  Step,
  StepLabel,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { Profil } from "../../types";
import { useProfiles, useIsMobile } from "../../hooks";
import { imprumutService } from "../../services";
import { AuthContext } from "../../context/AuthContext";

interface TransferModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (count: number, sourceName: string, destName: string) => void;
}

interface ArticleItem {
  Id: number;
  ArticolId: number;
  Nume: string;
  Numar: number;
  Gen: string;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const { authToken } = useContext(AuthContext);
  const { profiles, loading: profilesLoading } = useProfiles();
  const isMobile = useIsMobile();
  const [sourceProfile, setSourceProfile] = useState<Profil | null>(null);
  const [destProfile, setDestProfile] = useState<Profil | null>(null);
  const [sourceArticles, setSourceArticles] = useState<ArticleItem[]>([]);
  const [selectedArticleIds, setSelectedArticleIds] = useState<number[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [error, setError] = useState<string>("");
  const [showSummary, setShowSummary] = useState(false);

  const handleSourceChange = async (_event: any, profile: Profil | null) => {
    if (!authToken || !profile) {
      setSourceProfile(null);
      setSourceArticles([]);
      setSelectedArticleIds([]);
      setDestProfile(null);
      setShowSummary(false);
      return;
    }
    
    setLoadingArticles(true);
    setError("");
    setSelectedArticleIds([]);
    setShowSummary(false);
    try {
      const articles = await imprumutService.getActiveLoansForUser(authToken, profile.Id);
      if (articles.length === 0) {
        setError("Acest utilizator nu are împrumuturi active de transferat.");
        setSourceArticles([]);
        setSourceProfile(null);
      } else {
        setSourceProfile(profile);
        setSourceArticles(articles);
        // Select all by default
        setSelectedArticleIds(articles.map((a: ArticleItem) => a.ArticolId));
      }
    } catch (err: any) {
      setError("Eroare la încărcarea împrumuturilor utilizatorului.");
      setSourceArticles([]);
      setSourceProfile(null);
    } finally {
      setLoadingArticles(false);
    }
  };

  const handleDestChange = (_event: any, profile: Profil | null) => {
    if (profile?.Id === sourceProfile?.Id) {
      setError("Nu se poate transfera către același utilizator.");
      setDestProfile(null);
      return;
    }
    setDestProfile(profile);
    setError("");
    setShowSummary(false);
  };

  const handleToggleArticle = (articleId: number) => {
    setSelectedArticleIds(prev =>
      prev.includes(articleId)
        ? prev.filter(id => id !== articleId)
        : [...prev, articleId]
    );
    setShowSummary(false);
  };

  const handleToggleAll = () => {
    if (selectedArticleIds.length === sourceArticles.length) {
      setSelectedArticleIds([]);
    } else {
      setSelectedArticleIds(sourceArticles.map(a => a.ArticolId));
    }
    setShowSummary(false);
  };

  const handleShowSummary = () => {
    if (!sourceProfile || !destProfile || selectedArticleIds.length === 0) return;
    setError("");
    setShowSummary(true);
  };

  const handleTransfer = async () => {
    if (!authToken || !sourceProfile || !destProfile || selectedArticleIds.length === 0) return;

    setTransferring(true);
    setError("");
    try {
      const result = await imprumutService.transferImprumuturi(
        authToken,
        sourceProfile.Id,
        destProfile.Id,
        selectedArticleIds
      );
      const sourceName = `${sourceProfile.Nume} ${sourceProfile.Prenume}`;
      const destName = `${destProfile.Nume} ${destProfile.Prenume}`;
      onSuccess(result.count, sourceName, destName);
      handleClose();
    } catch (err: any) {
      const errorMsg = err.response?.data?.msg || "Transfer eșuat. Vă rugăm încercați din nou.";
      setError(errorMsg);
    } finally {
      setTransferring(false);
    }
  };

  const handleClose = () => {
    setSourceProfile(null);
    setDestProfile(null);
    setSourceArticles([]);
    setSelectedArticleIds([]);
    setError("");
    setShowSummary(false);
    onClose();
  };

  const selectedArticles = useMemo(() => {
    return sourceArticles.filter(a => selectedArticleIds.includes(a.ArticolId));
  }, [sourceArticles, selectedArticleIds]);

  const groupArticlesByGen = (articles: ArticleItem[]) => {
    return articles.reduce((acc, article) => {
      if (!acc[article.Gen]) {
        acc[article.Gen] = [];
      }
      acc[article.Gen].push(article);
      return acc;
    }, {} as Record<string, ArticleItem[]>);
  };

  const groupedArticles = useMemo(() => groupArticlesByGen(sourceArticles), [sourceArticles]);
  
  const groupedSelectedArticles = useMemo(() => groupArticlesByGen(selectedArticles), [selectedArticles]);

  const canTransfer = sourceProfile && destProfile && selectedArticleIds.length > 0;

  const availableDestProfiles = useMemo(() => {
    return profiles.filter(p => p.Id !== sourceProfile?.Id);
  }, [profiles, sourceProfile]);

  return (
    <Dialog open={open} onClose={handleClose} maxWidth={showSummary ? "md" : "lg"} fullWidth fullScreen={isMobile}>
      <DialogTitle>
        Transfer Împrumuturi
        <IconButton
          onClick={handleClose}
          sx={{
            position: "absolute",
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Stepper activeStep={showSummary ? 1 : 0} sx={{ mb: 3 }}>
          <Step completed={showSummary}>
            <StepLabel>Selectare Utilizatori și Articole</StepLabel>
          </Step>
          <Step>
            <StepLabel>Sumar Transfer</StepLabel>
          </Step>
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {showSummary ? (
          <Paper sx={{ p: 3, bgcolor: "background.default" }}>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>De la:</strong> {sourceProfile?.Nume} {sourceProfile?.Prenume}
              </Typography>
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="body1" sx={{ mb: 1 }}>
                <strong>Către:</strong> {destProfile?.Nume} {destProfile?.Prenume}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="body1" sx={{ mb: 2 }}>
              <strong>Articole de transferat:</strong> {selectedArticleIds.length}
            </Typography>

            <Box sx={{ maxHeight: 300, overflow: "auto" }}>
              {Object.entries(groupedSelectedArticles).map(([gen, articles]) => (
                <Box key={gen} sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" fontWeight="bold" color="primary">
                    {gen} ({articles.length})
                  </Typography>
                  <Box sx={{ pl: 2 }}>
                    {articles.map((article) => (
                      <Typography key={article.ArticolId} variant="body2">
                        • {article.Nume} (Nr. {article.Numar})
                      </Typography>
                    ))}
                  </Box>
                </Box>
              ))}
            </Box>

            <Divider sx={{ my: 2 }} />

            <Alert severity="info">
              Articolele vor fi marcate ca predate de utilizatorul sursă și vor fi create împrumuturi noi pentru utilizatorul destinație.
            </Alert>
          </Paper>
        ) : (
          <Box sx={{ display: "flex", gap: 3, minHeight: 500 }}>
            {/* Left Side - Source User */}
            <Box sx={{ flex: 1 }}>
              <Paper sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" gutterBottom>
                  De la (Sursă)
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                <Autocomplete
                  options={profiles}
                  getOptionLabel={(option) => `${option.Nume} ${option.Prenume}`}
                  value={sourceProfile}
                  onChange={handleSourceChange}
                  loading={profilesLoading}
                  disabled={loadingArticles}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Selectează utilizator"
                      placeholder="Caută după nume..."
                    />
                  )}
                  sx={{ mb: 2 }}
                />

                {loadingArticles && (
                  <Box sx={{ display: "flex", justifyContent: "center", p: 3 }}>
                    <CircularProgress />
                  </Box>
                )}

                {sourceProfile && !loadingArticles && sourceArticles.length > 0 && (
                  <>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                      <Typography variant="subtitle2">
                        Articole împrumutate ({sourceArticles.length})
                      </Typography>
                      <Button size="small" onClick={handleToggleAll}>
                        {selectedArticleIds.length === sourceArticles.length ? "Deselectează Tot" : "Selectează Tot"}
                      </Button>
                    </Box>

                    <Box sx={{ maxHeight: 280, overflow: "auto" }}>
                      {Object.entries(groupedArticles).map(([gen, articles]) => (
                        <Box key={gen} sx={{ mb: 2 }}>
                          <Typography variant="subtitle2" fontWeight="bold" color="primary">
                            {gen} ({articles.length})
                          </Typography>
                          <Box sx={{ pl: 1 }}>
                            {articles.map((article) => (
                              <FormControlLabel
                                key={article.ArticolId}
                                control={
                                  <Checkbox
                                    checked={selectedArticleIds.includes(article.ArticolId)}
                                    onChange={() => handleToggleArticle(article.ArticolId)}
                                    size="small"
                                  />
                                }
                                label={
                                  <Typography variant="body2">
                                    {article.Nume} (Nr. {article.Numar})
                                  </Typography>
                                }
                              />
                            ))}
                          </Box>
                        </Box>
                      ))}
                    </Box>

                    {selectedArticleIds.length > 0 && (
                      <Alert severity="info" sx={{ mt: 2 }}>
                        Selectate: {selectedArticleIds.length} din {sourceArticles.length} articole
                      </Alert>
                    )}
                  </>
                )}
              </Paper>
            </Box>

            {/* Right Side - Destination User */}
            <Box sx={{ flex: 1 }}>
              <Paper sx={{ p: 2, height: "100%" }}>
                <Typography variant="h6" gutterBottom>
                  Către (Destinație)
                </Typography>
                <Divider sx={{ mb: 2 }} />
                
                {!sourceProfile ? (
                  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", height: "calc(100% - 60px)" }}>
                    <Typography variant="body2" color="text.secondary" textAlign="center">
                      Mai întâi selectați utilizatorul sursă
                    </Typography>
                  </Box>
                ) : (
                  <>
                    <Autocomplete
                      options={availableDestProfiles}
                      getOptionLabel={(option) => `${option.Nume} ${option.Prenume}`}
                      value={destProfile}
                      onChange={handleDestChange}
                      loading={profilesLoading}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="Selectează utilizator"
                          placeholder="Caută după nume..."
                        />
                      )}
                      sx={{ mb: 2 }}
                    />

                    {destProfile && (
                      <>
                        <Alert severity="success" sx={{ mb: 2 }}>
                          {selectedArticleIds.length} {selectedArticleIds.length === 1 ? "articol" : "articole"} vor fi transferate către acest utilizator
                        </Alert>

                        <Typography variant="body2" color="text.secondary">
                          Articolele vor fi marcate ca predate de utilizatorul sursă și vor fi create împrumuturi noi pentru utilizatorul destinație.
                        </Typography>
                      </>
                    )}
                  </>
                )}
              </Paper>
            </Box>
          </Box>
        )}
      </DialogContent>
      <DialogActions>
        {showSummary ? (
          <>
            <Button onClick={() => setShowSummary(false)} disabled={transferring}>
              Înapoi
            </Button>
            <Button onClick={handleTransfer} variant="contained" color="primary" disabled={transferring}>
              {transferring ? "Se transferă..." : "Confirmă Transfer"}
            </Button>
          </>
        ) : (
          <>
            <Button onClick={handleClose} disabled={transferring}>
              Anulează
            </Button>
            <Button
              onClick={handleShowSummary}
              variant="contained"
              color="primary"
              disabled={!canTransfer}
            >
              Următorul
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};
