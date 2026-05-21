import { useContext, useState, useEffect } from "react";
import { 
  Box, 
  Button, 
  Typography, 
  CircularProgress, 
  TextField, 
  Autocomplete,
  Fade,
} from "@mui/material";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Profil, ArticolScanat } from "../types";
import { imprumutService, profilService } from "../services";
import { useBarcodeScanner, useIsMobile } from "../hooks";
import { ScannedArticlesTable } from "./tables";
import { ConfirmationModal } from "./modals";
import { ManualCodeEntryModal } from "./modals/ManualCodeEntryModal";

export const ImprumutaCostum = () => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const isMobile = useIsMobile();
  const [utilizatorSelectat, setUtilizatorSelectat] = useState<Profil | null>(null);
  const [modalDeschis, setModalDeschis] = useState(false);
  const [manualModalDeschis, setManualModalDeschis] = useState(false);
  const [validationData, setValidationData] = useState<any[]>([]);
  const [validating, setValidating] = useState(false);
  
  // Autocomplete states
  const [inputValue, setInputValue] = useState("");
  const [options, setOptions] = useState<Profil[]>([]);
  const [loading, setLoading] = useState(false);
  
  const { scannedArticles, removeArticle, clearArticles, addArticle } = useBarcodeScanner(!!utilizatorSelectat);

  // Debounced search effect
  useEffect(() => {
    if (!authToken || inputValue.length < 2) {
      setOptions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await profilService.searchProfils(authToken, inputValue);
        setOptions(results);
      } catch (error: any) {
        console.error("Error searching profiles:", error);
        const errorMessage = error.response?.data?.msg || "Eroare la căutarea utilizatorilor";
        showToast(errorMessage, "error");
        setOptions([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue, authToken, showToast]);

  const handleFinalizeazaImprumut = async () => {
    if (!authToken || scannedArticles.length === 0) return;

    setValidating(true);
    try {
      const articoleIds = scannedArticles.map((a) => a.Id);
      const validation = await imprumutService.validateArticole(authToken, articoleIds);
      setValidationData(validation);
      setModalDeschis(true);
    } catch (error: any) {
      console.error("Error validating articole:", error);
      const errorMessage = error.response?.data?.msg || "Eroare la validarea articolelor";
      showToast(errorMessage, "error");
    } finally {
      setValidating(false);
    }
  };

  const handleConfirmaImprumut = async () => {
    if (!authToken || !utilizatorSelectat) return;

    // Safety check: prevent borrowing if any articles are already borrowed
    if (validationData?.some(v => v.Status === "Imprumutat")) {
      showToast("Nu se pot împrumuta articole deja împrumutate", "error");
      return;
    }

    try {
      await imprumutService.createImprumut(authToken, {
        profilId: utilizatorSelectat.Id,
        articole: scannedArticles,
      });
      
      showToast("Imprumut creat cu succes!", "success");
      setModalDeschis(false);
      clearArticles();
      setUtilizatorSelectat(null);
      setValidationData([]);
      setInputValue("");
      setOptions([]);
    } catch (error: any) {
      console.error("Error creating imprumut:", error);
      const errorMessage = error.response?.data?.msg || "Eroare la crearea imprumutului";
      showToast(errorMessage, "error");
    }
  };

  const handleManualCodesSave = (articles: ArticolScanat[]) => {
    articles.forEach((article) => {
      addArticle(article);
    });
    showToast(`${articles.length} articol(e) adăugat(e) cu succes`, "success");
  };

  return (
    <Box sx={{ padding: { xs: 2, sm: 3 } }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h2" gutterBottom>
        Imprumuta costum
      </Typography>

      <Fade in timeout={500}>
        <Box sx={{ marginTop: 2, marginBottom: 3 }}>
          <Autocomplete
            value={utilizatorSelectat}
            onChange={(event, newValue) => {
              setUtilizatorSelectat(newValue);
              // Remove focus to prevent barcode scanner from filling the input
              if (newValue) {
                setTimeout(() => {
                  (document.activeElement as HTMLElement)?.blur();
                }, 0);
              }
            }}
            inputValue={inputValue}
            onInputChange={(event, newInputValue) => {
              setInputValue(newInputValue);
            }}
            options={options}
            loading={loading}
            getOptionLabel={(option) => 
              `${option.Nume} ${option.Prenume} - Costum ${option.NumarCostum}`
            }
            noOptionsText={inputValue.length < 2 ? "" : "Nu s-au găsit utilizatori"}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Selectează utilizator"
                placeholder="Tastați minim 2 caractere pentru căutare..."
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading ? <CircularProgress color="inherit" size={20} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            sx={{ width: { xs: '100%', sm: 600 } }}
          />
        </Box>
      </Fade>

      <Typography variant={isMobile ? 'body1' : 'h6'} component="h4" sx={{ marginTop: 2 }}>
        Utilizator selectat:{" "}
        {utilizatorSelectat === null
          ? ""
          : `${utilizatorSelectat.Nume} ${utilizatorSelectat.Prenume}; Numar costum: ${utilizatorSelectat.NumarCostum}`}
      </Typography>

      {utilizatorSelectat && (
        <Fade in timeout={500}>
          <Box sx={{ marginTop: 3 }}>
            <Box sx={{ 
              display: "flex", 
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: "space-between", 
              alignItems: { xs: 'stretch', sm: 'center' }, 
              mb: 2,
              gap: 2
            }}>
              <Typography variant={isMobile ? 'h6' : 'h5'} component="h3">
                Articole scanate:
              </Typography>
              <Button
                variant="outlined"
                onClick={() => setManualModalDeschis(true)}
                disabled={!utilizatorSelectat}
                size="small"
                fullWidth={isMobile}
              >
                Adaugă Cod Manual
              </Button>
            </Box>

            <ScannedArticlesTable 
              articles={scannedArticles} 
              onRemoveArticle={removeArticle} 
            />

            {scannedArticles.length > 0 && (
              <Box sx={{ marginTop: 3, display: "flex", justifyContent: "center" }}>
                <Button
                  variant="contained"
                  color="success"
                  size={isMobile ? 'medium' : 'large'}
                  onClick={handleFinalizeazaImprumut}
                  disabled={validating}
                  fullWidth={isMobile}
                  sx={{
                    maxWidth: { xs: '100%', sm: 300 },
                    py: { xs: 1.5, sm: 1 },
                  }}
                >
                  {validating ? (
                    <>
                      <CircularProgress size={24} color="inherit" sx={{ mr: 1 }} />
                      Validare...
                    </>
                  ) : (
                    "Finalizeaza Imprumut"
                  )}
                </Button>
              </Box>
            )}
          </Box>
        </Fade>
      )}

      <ConfirmationModal
        open={modalDeschis}
        onClose={() => {
          setModalDeschis(false);
          setValidationData([]);
        }}
        onConfirm={handleConfirmaImprumut}
        selectedProfile={utilizatorSelectat ?? undefined}
        scannedArticles={scannedArticles}
        validationData={validationData}
      />

      <ManualCodeEntryModal
        open={manualModalDeschis}
        onClose={() => setManualModalDeschis(false)}
        onSave={handleManualCodesSave}
        authToken={authToken}
      />
    </Box>
  );
};
