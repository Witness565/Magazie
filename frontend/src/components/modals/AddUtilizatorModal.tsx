import React, { useState } from "react";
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
  FormControlLabel,
  Checkbox,
  IconButton,
  InputAdornment,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useIsMobile } from "../../hooks";

interface AddUtilizatorModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    NumeUtilizator?: string;
    Parola?: string;
    Rol?: string;
    Nume: string;
    Prenume: string;
    Email: string;
    Telefon: string;
    TipUtilizator: string;
    NumarCostum: number;
    createUserAccount: boolean;
  }) => void;
  saving: boolean;
}

export const AddUtilizatorModal: React.FC<AddUtilizatorModalProps> = ({
  open,
  onClose,
  onSave,
  saving,
}) => {
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState({
    NumeUtilizator: "",
    Parola: "",
    Rol: "User",
    Nume: "",
    Prenume: "",
    Email: "",
    Telefon: "",
    TipUtilizator: "",
    NumarCostum: 0,
  });

  const [createUserAccount, setCreateUserAccount] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = () => {
    onSave({ ...formData, createUserAccount });
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleClose = () => {
    setFormData({
      NumeUtilizator: "",
      Parola: "",
      Rol: "User",
      Nume: "",
      Prenume: "",
      Email: "",
      Telefon: "",
      TipUtilizator: "",
      NumarCostum: 0,
    });
    setCreateUserAccount(true);
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth fullScreen={isMobile}>
      <DialogTitle>Adaugă Utilizator Nou</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={createUserAccount}
                onChange={(e) => setCreateUserAccount(e.target.checked)}
              />
            }
            label="Creează și cont utilizator (username și parolă)"
          />
          {createUserAccount && (
            <>
              <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label="Nume Utilizator"
              fullWidth
              value={formData.NumeUtilizator}
              onChange={(e) => handleChange("NumeUtilizator", e.target.value)}
              required
            />
            <TextField
              label="Parolă"
              fullWidth
              type={showPassword ? "text" : "password"}
              value={formData.Parola}
              onChange={(e) => handleChange("Parola", e.target.value)}
              required
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
              </Box>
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
            </>
          )}
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label="Nume"
              fullWidth
              value={formData.Nume}
              onChange={(e) => handleChange("Nume", e.target.value)}
              required
            />
            <TextField
              label="Prenume"
              fullWidth
              value={formData.Prenume}
              onChange={(e) => handleChange("Prenume", e.target.value)}
              required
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
            <FormControl fullWidth required>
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
        <Button onClick={handleClose} disabled={saving} fullWidth={isMobile}>
          Anulează
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={saving} fullWidth={isMobile}>
          {saving ? "Salvare..." : "Salvează"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
