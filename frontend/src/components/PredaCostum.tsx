import { useContext, useState, useEffect } from "react";
import {
  Box,
  Button,
  Typography,
  CircularProgress,
  Modal,
  Divider,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
  FormControlLabel,
  TextField,
  Autocomplete,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Profil, PredareArticolValidation, AuditItem, ArticolScanat } from "../types";
import { imprumutService, profilService } from "../services";
import { useBarcodeScanner, useIsMobile } from "../hooks";
import { ScannedArticlesTable } from "./tables";
import { ManualCodeEntryModal } from "./modals/ManualCodeEntryModal";
import { formatCostumeName } from "../utils";

export const PredaCostum = () => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const isMobile = useIsMobile();
  const [utilizatorSelectat, setUtilizatorSelectat] = useState<Profil | null>(null);
  const [modalDeschis, setModalDeschis] = useState(false);
  const [manualModalDeschis, setManualModalDeschis] = useState(false);
  const [validationData, setValidationData] = useState<PredareArticolValidation[]>([]);
  const [validating, setValidating] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [adminConfirmed, setAdminConfirmed] = useState(false);
  const [auditDates, setAuditDates] = useState<{ [key: string]: Date | null }>({});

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

  // Separate articles based on status
  const getArticlesByStatus = () => {
    const imprumutat = validationData.filter((v) => v.Status === "Imprumutat");
    const inMagazie = validationData.filter((v) => v.Status === "Magazie");
    return { imprumutat, inMagazie };
  };

  // Check if there are borrower mismatches
  const hasMismatches = () => {
    if (!utilizatorSelectat) return false;
    return validationData.some(
      (v) => v.Status === "Imprumutat" && v.ImprumutatDeId !== utilizatorSelectat.Id
    );
  };

  const handleFinalizeazaPredare = async () => {
    if (!authToken || scannedArticles.length === 0) return;

    setValidating(true);
    try {
      const articoleIds = scannedArticles.map((a) => a.Id);
      const validation = await imprumutService.validateReturns(authToken, articoleIds);
      setValidationData(validation);
      
      // Initialize audit dates for Magazie items
      const initialDates: { [key: string]: Date | null } = {};
      validation.forEach((v) => {
        if (v.Status === "Magazie") {
          initialDates[v.Id] = null;
        }
      });
      setAuditDates(initialDates);
      
      setModalDeschis(true);
      setActiveStep(0);
      setAdminConfirmed(false);
    } catch (error: any) {
      console.error("Error validating returns:", error);
      const errorMessage = error.response?.data?.msg || "Eroare la validarea articolelor";
      showToast(errorMessage, "error");
    } finally {
      setValidating(false);
    }
  };

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleConfirmaPredare = async () => {
    if (!authToken || !utilizatorSelectat) return;

    const { imprumutat, inMagazie } = getArticlesByStatus();

    // Prepare normal returns
    const normalReturns = imprumutat.map((v) => v.Id);

    // Prepare audit items
    const auditItems: AuditItem[] = inMagazie
      .filter((v) => auditDates[v.Id] !== null)
      .map((v) => ({
        articolId: v.Id,
        dataImprumut: auditDates[v.Id]!.toISOString().split("T")[0],
      }));

    // Validate audit dates
    if (inMagazie.length > 0) {
      const hasInvalidDates = inMagazie.some((v) => !auditDates[v.Id]);
      if (hasInvalidDates) {
        showToast("Toate articolele din magazie trebuie sa aiba o data de imprumut selectata", "error");
        return;
      }
    }

    try {
      await imprumutService.returnArticles(authToken, {
        predatDeId: utilizatorSelectat.Id,
        normalReturns: normalReturns.length > 0 ? normalReturns : undefined,
        auditItems: auditItems.length > 0 ? auditItems : undefined,
      });

      showToast("Predare efectuata cu succes!", "success");
      setModalDeschis(false);
      clearArticles();
      setUtilizatorSelectat(null);
      setValidationData([]);
      setAuditDates({});
      setActiveStep(0);
      setAdminConfirmed(false);
      setInputValue("");
      setOptions([]);
    } catch (error: any) {
      console.error("Error processing return:", error);
      const errorMessage = error.response?.data?.msg || "Eroare la procesarea predarii";
      showToast(errorMessage, "error");
    }
  };

  const canProceedFromStep1 = () => {
    if (hasMismatches() && !adminConfirmed) {
      return false;
    }
    return true;
  };

  const handleManualCodesSave = (articles: ArticolScanat[]) => {
    articles.forEach((article) => {
      addArticle(article);
    });
    showToast(`${articles.length} articol(e) adăugat(e) cu succes`, "success");
  };

  const getArticolValidation = (articolId: string): PredareArticolValidation | undefined => {
    return validationData?.find((v) => v.Id === articolId);
  };

  const renderStep1Content = () => {
    const { inMagazie } = getArticlesByStatus();
    const showMismatchWarning = hasMismatches();

    return (
      <Box>
        {showMismatchWarning && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Atenție! Unele articole au fost împrumutate de alte persoane decât cea care le predă.
          </Alert>
        )}

        {inMagazie.length > 0 && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Atenție! Unele articole sunt deja în magazie. Acestea vor necesita selectarea unei date de împrumut pentru audit.
          </Alert>
        )}

        <Typography variant="h6" gutterBottom>
          Persoana care predă
        </Typography>
        <Box sx={{ mb: 3, pl: 2 }}>
          <Typography>
            <strong>Nume:</strong> {utilizatorSelectat?.Nume} {utilizatorSelectat?.Prenume}
          </Typography>
          <Typography>
            <strong>Numar Costum:</strong> {utilizatorSelectat?.NumarCostum}
          </Typography>
          <Typography>
            <strong>Tip Utilizator:</strong> {utilizatorSelectat?.TipUtilizator}
          </Typography>
        </Box>

        <Typography variant="h6" gutterBottom>
          Articole de predat ({scannedArticles.length})
        </Typography>
        <TableContainer component={Paper} sx={{ mb: 3, maxWidth: '100%', overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ minWidth: isMobile ? 100 : 'auto' }}><strong>Nume Articol</strong></TableCell>
                <TableCell sx={{ minWidth: isMobile ? 60 : 'auto' }}><strong>Numar</strong></TableCell>
                <TableCell sx={{ minWidth: isMobile ? 60 : 'auto' }}><strong>Gen</strong></TableCell>
                <TableCell sx={{ minWidth: isMobile ? 150 : 'auto' }}><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {scannedArticles.map((articol) => {
                const validation = getArticolValidation(articol.Id);
                const isInMagazie = validation?.Status === "Magazie";
                const isMismatch =
                  validation?.Status === "Imprumutat" &&
                  validation.ImprumutatDeId !== utilizatorSelectat?.Id;

                return (
                  <TableRow
                    key={articol.Id}
                    hover
                    sx={{
                      backgroundColor: isInMagazie
                        ? "#fff3cd"
                        : isMismatch
                        ? "#ffe6e6"
                        : "inherit",
                    }}
                  >
                    <TableCell sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>{formatCostumeName(articol)}</TableCell>
                    <TableCell>{articol.Numar}</TableCell>
                    <TableCell>{articol.Gen}</TableCell>
                    <TableCell>
                      {isInMagazie ? (
                        <Typography variant="body2" color="warning.main" sx={{ fontWeight: "bold" }}>
                          Deja în magazie - necesită validare
                        </Typography>
                      ) : validation?.Status === "Imprumutat" ? (
                        <Box>
                          <Typography variant="body2" color="success.main">
                            Împrumutat de {validation.ImprumutatDe}
                          </Typography>
                          {isMismatch && (
                            <Typography variant="caption" color="error" sx={{ fontWeight: "bold" }}>
                              ⚠ Persoană diferită!
                            </Typography>
                          )}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Status necunoscut
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {showMismatchWarning && (
          <FormControlLabel
            control={
              <Checkbox
                checked={adminConfirmed}
                onChange={(e) => setAdminConfirmed(e.target.checked)}
              />
            }
            label="Confirm că am verificat diferențele și doresc să continui cu predarea"
          />
        )}
      </Box>
    );
  };

  const renderStep2Content = () => {
    const { inMagazie } = getArticlesByStatus();

    return (
      <Box>
        <Alert severity="info" sx={{ mb: 3 }}>
          Selectați data de împrumut pentru fiecare articol din magazie. Această informație va fi folosită pentru audit.
        </Alert>

        <Typography variant="h6" gutterBottom>
          Articole din magazie ({inMagazie.length})
        </Typography>

        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <TableContainer component={Paper} sx={{ maxWidth: '100%', overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ minWidth: isMobile ? 100 : 'auto' }}><strong>Nume Articol</strong></TableCell>
                  <TableCell sx={{ minWidth: isMobile ? 60 : 'auto' }}><strong>Numar</strong></TableCell>
                  <TableCell sx={{ minWidth: isMobile ? 60 : 'auto' }}><strong>Gen</strong></TableCell>
                  <TableCell sx={{ minWidth: isMobile ? 200 : 'auto' }}><strong>Data Împrumut</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inMagazie.map((validation) => {
                  const articol = scannedArticles.find((a) => a.Id === validation.Id);
                  return (
                    <TableRow key={validation.Id}>
                      <TableCell sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>{articol ? formatCostumeName(articol) : ""}</TableCell>
                      <TableCell>{articol?.Numar}</TableCell>
                      <TableCell>{articol?.Gen}</TableCell>
                      <TableCell>
                        <DatePicker
                          label="Data Împrumut"
                          value={auditDates[validation.Id]}
                          onChange={(newValue: Date | null) => {
                            setAuditDates((prev) => ({
                              ...prev,
                              [validation.Id]: newValue,
                            }));
                          }}
                          maxDate={new Date(new Date().setHours(0, 0, 0, 0) - 1)}
                          slotProps={{
                            textField: {
                              size: "small",
                              required: true,
                            },
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </LocalizationProvider>
      </Box>
    );
  };

  const { inMagazie } = getArticlesByStatus();
  const steps = inMagazie.length > 0 ? ["Verificare Articole", "Validare Articole"] : ["Verificare Articole"];

  return (
    <Box sx={{ padding: { xs: 2, sm: 3 } }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h2" gutterBottom>
        Preda costum
      </Typography>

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
              label="Selectează utilizator care predă"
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

      <Typography variant={isMobile ? 'body1' : 'h6'} component="h4" sx={{ marginTop: 2 }}>
        Persoana care predă:{" "}
        {utilizatorSelectat === null
          ? ""
          : `${utilizatorSelectat.Nume} ${utilizatorSelectat.Prenume}; Numar costum: ${utilizatorSelectat.NumarCostum}`}
      </Typography>

      {utilizatorSelectat && (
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

          <ScannedArticlesTable articles={scannedArticles} onRemoveArticle={removeArticle} />

          {scannedArticles.length > 0 && (
            <Box sx={{ marginTop: 3, display: "flex", justifyContent: "center" }}>
              <Button
                variant="contained"
                color="success"
                size={isMobile ? 'medium' : 'large'}
                onClick={handleFinalizeazaPredare}
                disabled={validating}
                fullWidth={isMobile}
                sx={{ maxWidth: { xs: '100%', sm: 300 } }}
              >
                {validating ? "Validare..." : "Finalizeaza Predare"}
              </Button>
            </Box>
          )}
        </Box>
      )}

      <Modal
        open={modalDeschis}
        onClose={() => {
          setModalDeschis(false);
          setValidationData([]);
          setAuditDates({});
          setActiveStep(0);
          setAdminConfirmed(false);
        }}
        aria-labelledby="modal-sumar-predare"
      >
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: { xs: '95%', sm: '90%', md: 800 },
            bgcolor: "background.paper",
            boxShadow: 24,
            p: { xs: 2, sm: 3, md: 4 },
            borderRadius: 2,
            maxHeight: "90vh",
            overflow: "auto",
          }}
        >
          <Typography id="modal-sumar-predare" variant={isMobile ? 'h6' : 'h5'} component="h2" gutterBottom>
            Sumar Predare
          </Typography>
          <Divider sx={{ mb: 3 }} />

          {steps.length > 1 && (
            <Stepper activeStep={activeStep} orientation={isMobile ? 'vertical' : 'horizontal'} sx={{ mb: 3 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          )}

          {activeStep === 0 ? renderStep1Content() : renderStep2Content()}

          <Box sx={{ 
            display: "flex", 
            flexDirection: { xs: 'column-reverse', sm: 'row' },
            justifyContent: "flex-end", 
            gap: { xs: 1, sm: 2 }, 
            mt: 3 
          }}>
            <Button
              variant="outlined"
              onClick={() => {
                setModalDeschis(false);
                setValidationData([]);
                setAuditDates({});
                setActiveStep(0);
                setAdminConfirmed(false);
              }}
              fullWidth={isMobile}
            >
              Inchide
            </Button>

            {activeStep === 1 && (
              <Button variant="outlined" onClick={handleBack} fullWidth={isMobile}>
                Inapoi
              </Button>
            )}

            {activeStep === 0 && steps.length > 1 ? (
              <Button
                variant="contained"
                color="primary"
                onClick={handleNext}
                disabled={!canProceedFromStep1()}
                fullWidth={isMobile}
              >
                Urmatorul Pas
              </Button>
            ) : (
              <Button
                variant="contained"
                color="success"
                onClick={handleConfirmaPredare}
                disabled={activeStep === 0 && !canProceedFromStep1()}
                fullWidth={isMobile}
              >
                Confirma Predare
              </Button>
            )}
          </Box>
        </Box>
      </Modal>

      <ManualCodeEntryModal
        open={manualModalDeschis}
        onClose={() => setManualModalDeschis(false)}
        onSave={handleManualCodesSave}
        authToken={authToken}
      />
    </Box>
  );
};