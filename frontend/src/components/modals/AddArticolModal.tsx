import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  Box,
  Typography,
  Button,
  Divider,
  TextField,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from "@mui/material";
import { decodeBarcode } from "../../utils/barcodeDecoder";
import { ArticolScanat } from "../../types";

interface AddArticolModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: { Id: string; Nume: string; Numar: number; Gen: string; Observatii?: string | null }) => void;
  saving: boolean;
}

const steps = ["Scanare ID", "Confirmare Date"];

export const AddArticolModal: React.FC<AddArticolModalProps> = ({
  open,
  onClose,
  onSave,
  saving,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [scannedId, setScannedId] = useState("");
  const [decodedArticle, setDecodedArticle] = useState<ArticolScanat | null>(null);
  const [error, setError] = useState("");
  const barcodeBufferRef = useRef<string>("");

  // Editable fields for step 2
  const [editableNume, setEditableNume] = useState("");
  const [editableNumar, setEditableNumar] = useState<number>(0);
  const [editableGen, setEditableGen] = useState("");
  const [editableObservatii, setEditableObservatii] = useState("");

  useEffect(() => {
    if (!open) {
      // Reset on close
      setActiveStep(0);
      setScannedId("");
      setDecodedArticle(null);
      setError("");
      barcodeBufferRef.current = "";
      setEditableObservatii("");
    }
  }, [open]);

  useEffect(() => {
    if (!open || activeStep !== 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        const barcode = barcodeBufferRef.current.trim();
        if (barcode !== "") {
          handleBarcodeScanned(barcode);
          barcodeBufferRef.current = "";
        }
      } else if (e.key.length === 1) {
        barcodeBufferRef.current += e.key;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, activeStep]);

  const handleBarcodeScanned = (barcode: string) => {
    setError("");
    
    // Validate barcode format
    if (barcode.length !== 8) {
      setError("Format ID invalid. Trebuie să aibă 8 caractere.");
      return;
    }

    try {
      const decoded = decodeBarcode(barcode);
      
      if (!decoded.Nume || decoded.Numar === -1) {
        setError("ID-ul nu poate fi decodat. Verifică formatul.");
        return;
      }

      setScannedId(barcode);
      setDecodedArticle(decoded);
      // Populate editable fields
      setEditableNume(decoded.Nume || "");
      setEditableNumar(decoded.Numar || 0);
      setEditableGen(decoded.Gen || "");
      setActiveStep(1);
    } catch (err) {
      setError("Eroare la decodarea ID-ului.");
    }
  };

  const handleManualInput = () => {
    if (scannedId.trim()) {
      handleBarcodeScanned(scannedId.trim().toUpperCase());
    }
  };

  const handleBack = () => {
    setActiveStep(0);
    setError("");
  };

  const handleSave = () => {
    if (decodedArticle && editableNume && editableNumar !== undefined && editableGen) {
      onSave({
        Id: decodedArticle.Id,
        Nume: editableNume,
        Numar: editableNumar,
        Gen: editableGen,
        Observatii: editableObservatii.trim() || null,
      });
    }
  };

  const handleClose = () => {
    if (!saving) {
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: '95%', sm: 600 },
          maxWidth: { xs: '100%', sm: 600 },
          maxHeight: { xs: '95vh', sm: '90vh' },
          bgcolor: "background.paper",
          boxShadow: 24,
          p: { xs: 2, sm: 4 },
          borderRadius: 2,
          display: "flex",
          flexDirection: "column",
          overflow: 'auto',
        }}
      >
        <Typography id="modal-add-articol" variant="h5" component="h2" gutterBottom>
          Adaugă Articol Nou
        </Typography>
        <Divider sx={{ mb: 3 }} />

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box sx={{ flex: 1, overflowY: "auto", pr: 1 }}>
        {activeStep === 0 && (
          <Box>
            <Alert severity="info" sx={{ mb: 3 }}>
              Scanează barcode-ul articolului sau introdu manual ID-ul.
              <br />
              <strong>Format:</strong> {"{Gen}{Nume}{Numar}00"} (ex: 1Res0100)
            </Alert>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            <TextField
              label="ID Articol"
              value={scannedId}
              onChange={(e) => setScannedId(e.target.value)}
              fullWidth
              autoFocus
              placeholder="Scanează sau introdu ID-ul..."
              disabled={saving}
              helperText="Apasă Enter după scanare sau click pe butonul Continuă"
            />

            <Box sx={{ mt: 3, display: "flex", justifyContent: "flex-end", gap: 2 }}>
              <Button onClick={handleClose} variant="outlined" disabled={saving}>
                Anulează
              </Button>
              <Button
                onClick={handleManualInput}
                variant="contained"
                disabled={!scannedId.trim() || saving}
              >
                Continuă
              </Button>
            </Box>
          </Box>
        )}

        {activeStep === 1 && decodedArticle && (
          <Box>
            <Alert severity="success" sx={{ mb: 3 }}>
              ID scanat și decodat cu succes!
            </Alert>

            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              <TextField
                label="ID Articol"
                value={decodedArticle.Id}
                disabled
                fullWidth
              />

              <TextField
                label="Nume Articol"
                value={editableNume}
                onChange={(e) => setEditableNume(e.target.value)}
                fullWidth
                required
              />

              <TextField
                label="Număr"
                type="number"
                value={editableNumar}
                onChange={(e) => setEditableNumar(Number(e.target.value))}
                fullWidth
                required
              />

              <FormControl fullWidth required>
                <InputLabel>Gen</InputLabel>
                <Select
                  value={editableGen}
                  label="Gen"
                  onChange={(e) => setEditableGen(e.target.value)}
                >
                  <MenuItem value="Baiat">Băiat</MenuItem>
                  <MenuItem value="Fata">Fată</MenuItem>
                  <MenuItem value="Universal">Universal</MenuItem>
                </Select>
              </FormControl>

              <TextField
                label="Observații"
                value={editableObservatii}
                onChange={(e) => setEditableObservatii(e.target.value)}
                fullWidth
                multiline
                minRows={2}
                maxRows={4}
                placeholder="Observații opționale..."
              />
            </Box>

            <Box sx={{ mt: 3, display: "flex", justifyContent: "space-between" }}>
              <Button onClick={handleBack} variant="outlined" disabled={saving}>
                Înapoi
              </Button>
              <Box sx={{ display: "flex", gap: 2 }}>
                <Button onClick={handleClose} variant="outlined" disabled={saving}>
                  Anulează
                </Button>
                <Button onClick={handleSave} variant="contained" disabled={saving}>
                  {saving ? "Salvare..." : "Adaugă Articol"}
                </Button>
              </Box>
            </Box>
          </Box>
        )}
        </Box>
      </Box>
    </Modal>
  );
};
