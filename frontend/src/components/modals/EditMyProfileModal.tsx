import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
} from "@mui/material";
import { useIsMobile } from "../../hooks";

interface EditMyProfileModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    Nume: string;
    Prenume: string;
    Email: string;
    Telefon: string;
  }) => void;
  profileData: {
    Nume: string;
    Prenume: string;
    Email: string;
    Telefon: string;
  } | null;
  saving: boolean;
}

export const EditMyProfileModal: React.FC<EditMyProfileModalProps> = ({
  open,
  onClose,
  onSave,
  profileData,
  saving,
}) => {
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState({
    Nume: "",
    Prenume: "",
    Email: "",
    Telefon: "",
  });

  const [errors, setErrors] = useState<{
    Nume?: string;
    Prenume?: string;
    Email?: string;
  }>({});

  useEffect(() => {
    if (profileData) {
      setFormData({
        Nume: profileData.Nume || "",
        Prenume: profileData.Prenume || "",
        Email: profileData.Email || "",
        Telefon: profileData.Telefon || "",
      });
      setErrors({});
    }
  }, [profileData]);

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validate = (): boolean => {
    const newErrors: { Nume?: string; Prenume?: string; Email?: string } = {};

    if (!formData.Nume.trim()) {
      newErrors.Nume = "Numele este obligatoriu";
    }

    if (!formData.Prenume.trim()) {
      newErrors.Prenume = "Prenumele este obligatoriu";
    }

    if (!formData.Email.trim()) {
      newErrors.Email = "Email-ul este obligatoriu";
    } else if (!validateEmail(formData.Email)) {
      newErrors.Email = "Adresa de email nu este validă";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSave(formData);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth fullScreen={isMobile}>
      <DialogTitle>Editează Profilul Meu</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Box sx={{ display: "flex", flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            <TextField
              label="Nume"
              fullWidth
              value={formData.Nume}
              onChange={(e) => handleChange("Nume", e.target.value)}
              required
              error={!!errors.Nume}
              helperText={errors.Nume}
              disabled={saving}
            />
            <TextField
              label="Prenume"
              fullWidth
              value={formData.Prenume}
              onChange={(e) => handleChange("Prenume", e.target.value)}
              required
              error={!!errors.Prenume}
              helperText={errors.Prenume}
              disabled={saving}
            />
          </Box>
          <TextField
            label="Email"
            fullWidth
            type="email"
            value={formData.Email}
            onChange={(e) => handleChange("Email", e.target.value)}
            required
            error={!!errors.Email}
            helperText={errors.Email}
            disabled={saving}
          />
          <TextField
            label="Telefon"
            fullWidth
            value={formData.Telefon}
            onChange={(e) => handleChange("Telefon", e.target.value)}
            disabled={saving}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 }, px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving} fullWidth={isMobile}>
          Anulează
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={saving}
          fullWidth={isMobile}
        >
          {saving ? "Se salvează..." : "Salvează"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
