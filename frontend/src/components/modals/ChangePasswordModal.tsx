import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
  FormControlLabel,
  Checkbox,
  IconButton,
  InputAdornment,
  Alert,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useIsMobile } from "../../hooks";

interface ChangePasswordModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: {
    currentPassword?: string;
    newPassword: string;
    forgotPassword: boolean;
  }) => void;
  saving: boolean;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  open,
  onClose,
  onSave,
  saving,
}) => {
  const isMobile = useIsMobile();
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [forgotPassword, setForgotPassword] = useState(false);

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [errors, setErrors] = useState<{
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  const handleClose = () => {
    // Reset form on close
    setFormData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setForgotPassword(false);
    setShowPasswords({ current: false, new: false, confirm: false });
    setErrors({});
    onClose();
  };

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) {
      return "Parola trebuie să aibă cel puțin 8 caractere";
    }
    if (!/[A-Z]/.test(password)) {
      return "Parola trebuie să conțină cel puțin o literă mare";
    }
    if (!/\d/.test(password)) {
      return "Parola trebuie să conțină cel puțin o cifră";
    }
    return null;
  };

  const validate = (): boolean => {
    const newErrors: {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    } = {};

    // Validate current password (only if not forgot password)
    if (!forgotPassword && !formData.currentPassword.trim()) {
      newErrors.currentPassword = "Parola curentă este obligatorie";
    }

    // Validate new password
    if (!formData.newPassword.trim()) {
      newErrors.newPassword = "Parola nouă este obligatorie";
    } else {
      const passwordError = validatePassword(formData.newPassword);
      if (passwordError) {
        newErrors.newPassword = passwordError;
      }
    }

    // Validate confirm password
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Confirmarea parolei este obligatorie";
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Parolele nu se potrivesc";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSave({
        currentPassword: forgotPassword ? undefined : formData.currentPassword,
        newPassword: formData.newPassword,
        forgotPassword,
      });
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const togglePasswordVisibility = (field: "current" | "new" | "confirm") => {
    setShowPasswords((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleForgotPasswordChange = (checked: boolean) => {
    setForgotPassword(checked);
    // Clear current password field and error when checkbox is toggled
    if (checked) {
      setFormData((prev) => ({ ...prev, currentPassword: "" }));
      setErrors((prev) => ({ ...prev, currentPassword: undefined }));
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth fullScreen={isMobile}>
      <DialogTitle>Schimbă Parola</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {!forgotPassword && (
            <TextField
              label="Parola Curentă"
              fullWidth
              type={showPasswords.current ? "text" : "password"}
              value={formData.currentPassword}
              onChange={(e) => handleChange("currentPassword", e.target.value)}
              required
              error={!!errors.currentPassword}
              helperText={errors.currentPassword}
              disabled={saving}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => togglePasswordVisibility("current")}
                      edge="end"
                      disabled={saving}
                    >
                      {showPasswords.current ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}

          <FormControlLabel
            control={
              <Checkbox
                checked={forgotPassword}
                onChange={(e) => handleForgotPasswordChange(e.target.checked)}
                disabled={saving}
              />
            }
            label="Am uitat parola curentă"
          />

          {forgotPassword && (
            <Alert severity="warning" sx={{ mb: 1 }}>
              Activând această opțiune, parola va fi schimbată fără verificarea parolei curente.
            </Alert>
          )}

          <TextField
            label="Parola Nouă"
            fullWidth
            type={showPasswords.new ? "text" : "password"}
            value={formData.newPassword}
            onChange={(e) => handleChange("newPassword", e.target.value)}
            required
            error={!!errors.newPassword}
            helperText={errors.newPassword || "Minim 8 caractere, o literă mare și o cifră"}
            disabled={saving}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => togglePasswordVisibility("new")}
                    edge="end"
                    disabled={saving}
                  >
                    {showPasswords.new ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Confirmă Parola Nouă"
            fullWidth
            type={showPasswords.confirm ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={(e) => handleChange("confirmPassword", e.target.value)}
            required
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword}
            disabled={saving}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => togglePasswordVisibility("confirm")}
                    edge="end"
                    disabled={saving}
                  >
                    {showPasswords.confirm ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 }, px: 3, pb: 2 }}>
        <Button onClick={handleClose} disabled={saving} fullWidth={isMobile}>
          Anulează
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          color="primary"
          disabled={saving}
          fullWidth={isMobile}
        >
          {saving ? "Se schimbă..." : "Schimbă Parola"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
