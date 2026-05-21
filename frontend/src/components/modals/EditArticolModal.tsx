import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Divider,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  Box,
} from "@mui/material";
import { Articol } from "../../types";
import { useIsMobile } from "../../hooks";

interface EditArticolModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: { Nume: string; Numar: number; Gen: string; Observatii?: string | null }) => void;
  articol: Articol | null;
  saving: boolean;
}

export const EditArticolModal: React.FC<EditArticolModalProps> = ({
  open,
  onClose,
  onSave,
  articol,
  saving,
}) => {
  const isMobile = useIsMobile();
  const [nume, setNume] = useState("");
  const [numar, setNumar] = useState("");
  const [gen, setGen] = useState("");
  const [observatii, setObservatii] = useState("");
  const [errors, setErrors] = useState<{ nume?: string; numar?: string; gen?: string }>({});

  useEffect(() => {
    if (articol) {
      setNume(articol.Nume);
      setNumar(articol.Numar.toString());
      setGen(articol.Gen);
      setObservatii(articol.Observatii || "");
      setErrors({});
    }
  }, [articol]);

  const validate = () => {
    const newErrors: { nume?: string; numar?: string; gen?: string } = {};
    
    if (!nume.trim()) {
      newErrors.nume = "Numele este obligatoriu";
    }
    
    if (!numar.trim()) {
      newErrors.numar = "Numărul este obligatoriu";
    } else if (isNaN(Number(numar)) || Number(numar) <= 0) {
      newErrors.numar = "Numărul trebuie să fie un număr pozitiv";
    }
    
    if (!gen) {
      newErrors.gen = "Genul este obligatoriu";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      onSave({
        Nume: nume,
        Numar: Number(numar),
        Gen: gen,
        Observatii: observatii.trim() || null,
      });
    }
  };

  const handleClose = () => {
    if (!saving) {
      setErrors({});
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth fullScreen={isMobile}>
      <DialogTitle>Editează Articol</DialogTitle>
      <Divider />
      <DialogContent>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, mt: 1 }}>
          <TextField
            label="ID"
            value={articol?.Id || ""}
            disabled
            fullWidth
            size="small"
          />

          <TextField
            label="Nume Articol"
            value={nume}
            onChange={(e) => setNume(e.target.value)}
            error={!!errors.nume}
            helperText={errors.nume}
            fullWidth
            required
            disabled={saving}
          />

          <TextField
            label="Număr"
            type="number"
            value={numar}
            onChange={(e) => setNumar(e.target.value)}
            error={!!errors.numar}
            helperText={errors.numar}
            fullWidth
            required
            disabled={saving}
          />

          <FormControl fullWidth required error={!!errors.gen} disabled={saving}>
            <InputLabel>Gen</InputLabel>
            <Select
              value={gen}
              label="Gen"
              onChange={(e) => setGen(e.target.value)}
            >
              <MenuItem value="Baiat">Băiat</MenuItem>
              <MenuItem value="Fata">Fată</MenuItem>
              <MenuItem value="Universal">Universal</MenuItem>
            </Select>
            {errors.gen && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                {errors.gen}
              </Typography>
            )}
          </FormControl>

          <TextField
            label="Status"
            value={articol?.Status || ""}
            disabled
            fullWidth
            size="small"
            helperText="Status-ul este gestionat automat"
          />

          <TextField
            label="Observații"
            value={observatii}
            onChange={(e) => setObservatii(e.target.value)}
            fullWidth
            multiline
            minRows={2}
            maxRows={5}
            disabled={saving}
            placeholder="Observații opționale..."
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 }, px: 3, pb: 2 }}>
        <Button onClick={handleClose} variant="outlined" disabled={saving} fullWidth={isMobile}>
          Anulează
        </Button>
        <Button onClick={handleSave} variant="contained" disabled={saving} fullWidth={isMobile}>
          {saving ? "Salvare..." : "Salvează"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
