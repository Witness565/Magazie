import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { UtilizatorCuProfil } from "../../services";
import { useIsMobile } from "../../hooks";

interface EditUtilizatorModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    NumeUtilizator: string;
    Rol: string;
    Nume: string;
    Prenume: string;
    Email: string;
    Telefon: string;
    TipUtilizator: string;
    NumarCostum: number;
  }) => void;
  utilizator: UtilizatorCuProfil | null;
  saving: boolean;
}

export const EditUtilizatorModal: React.FC<EditUtilizatorModalProps> = ({
  open,
  onClose,
  onSave,
  utilizator,
  saving,
}) => {
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState({
    NumeUtilizator: "",
    Rol: "",
    Nume: "",
    Prenume: "",
    Email: "",
    Telefon: "",
    TipUtilizator: "",
    NumarCostum: 0,
  });

  useEffect(() => {
    if (utilizator) {
      setFormData({
        NumeUtilizator: utilizator.NumeUtilizator || "",
        Rol: utilizator.Rol || "",
        Nume: utilizator.Nume || "",
        Prenume: utilizator.Prenume || "",
        Email: utilizator.Email || "",
        Telefon: utilizator.Telefon || "",
        TipUtilizator: utilizator.TipUtilizator || "",
        NumarCostum: utilizator.NumarCostum || 0,
      });
    }
  }, [utilizator]);

  const handleSubmit = () => {
    onSave(formData);
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth fullScreen={isMobile}>
      <DialogTitle>Editează Utilizator</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "flex", flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <TextField
              label="Nume Utilizator"
              fullWidth
              value={formData.NumeUtilizator}
              onChange={(e) => handleChange("NumeUtilizator", e.target.value)}
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Rol</InputLabel>
              <Select
                value={formData.Rol}
                label="Rol"
                onChange={(e) => handleChange("Rol", e.target.value)}
              >
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="User">User</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ display: "flex", flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <TextField
              label="Nume"
              fullWidth
              value={formData.Nume}
              onChange={(e) => handleChange("Nume", e.target.value)}
            />
            <TextField
              label="Prenume"
              fullWidth
              value={formData.Prenume}
              onChange={(e) => handleChange("Prenume", e.target.value)}
            />
          </Box>
          <TextField
            label="Email"
            fullWidth
            type="email"
            value={formData.Email}
            onChange={(e) => handleChange("Email", e.target.value)}
          />
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label="Telefon"
              fullWidth
              value={formData.Telefon}
              onChange={(e) => handleChange("Telefon", e.target.value)}
            />
            <FormControl fullWidth>
              <InputLabel>Tip Utilizator</InputLabel>
              <Select
                value={formData.TipUtilizator}
                label="Tip Utilizator"
                onChange={(e) => handleChange("TipUtilizator", e.target.value)}
              >
                <MenuItem value="Student">Student</MenuItem>
                <MenuItem value="Absolvent">Absolvent</MenuItem>
                <MenuItem value="Cursant">Cursant</MenuItem>
                <MenuItem value="Extern">Extern</MenuItem>
                <MenuItem value="Coregraf">Coregraf</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <TextField
            label="Număr Costum"
            fullWidth
            type="number"
            value={formData.NumarCostum}
            onChange={(e) => handleChange("NumarCostum", parseInt(e.target.value) || 0)}
            inputProps={{ min: 0 }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 }, px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving} fullWidth={isMobile}>
          Anulează
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={saving} fullWidth={isMobile}>
          {saving ? "Salvare..." : "Salvează"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
