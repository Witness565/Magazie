import React from "react";
import {
  Modal,
  Box,
  Typography,
  Button,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { ArticolScanat, Profil, ArticolValidation } from "../../types";
import { formatCostumeName } from "../../utils";

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  selectedProfile?: Profil;
  scannedArticles: ArticolScanat[];
  validationData?: ArticolValidation[];
}

export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  open,
  onClose,
  onConfirm,
  selectedProfile,
  scannedArticles,
  validationData,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const getArticolValidation = (articolId: string): ArticolValidation | undefined => {
    return validationData?.find((v) => v.Id === articolId);
  };

  const hasImprumutatArticles = validationData?.some(
    (v) => v.Status === "Imprumutat"
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
    >
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: { xs: '95%', sm: 700 },
          maxWidth: { xs: '100%', sm: 700 },
          bgcolor: "background.paper",
          boxShadow: 24,
          p: { xs: 2, sm: 4 },
          borderRadius: 2,
          maxHeight: { xs: '95vh', sm: '90vh' },
          overflow: "auto",
        }}
      >
        <Typography variant="h5" component="h2" gutterBottom>
          Sumar Imprumut
        </Typography>
        <Divider sx={{ mb: 2 }} />

        {hasImprumutatArticles && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Atenție! Unele articole sunt deja împrumutate.
          </Alert>
        )}

        <Typography variant="h6" gutterBottom>
          Utilizator
        </Typography>
        <Box sx={{ mb: 3, pl: 2 }}>
          <Typography>
            <strong>Nume:</strong> {selectedProfile?.Nume} {selectedProfile?.Prenume}
          </Typography>
          <Typography>
            <strong>Numar Costum:</strong> {selectedProfile?.NumarCostum}
          </Typography>
          <Typography>
            <strong>Tip Utilizator:</strong> {selectedProfile?.TipUtilizator}
          </Typography>
        </Box>

        <Typography variant="h6" gutterBottom>
          Articole Imprumutate ({scannedArticles.length})
        </Typography>
        <TableContainer component={Paper} sx={{ mb: 3, overflowX: 'auto' }}>
          <Table size={isMobile ? "small" : "medium"}>
            <TableHead>
              <TableRow>
                <TableCell><strong>Nume Articol</strong></TableCell>
                <TableCell><strong>Numar</strong></TableCell>
                <TableCell><strong>Gen</strong></TableCell>
                <TableCell><strong>Status</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {scannedArticles.map((articol) => {
                const validation = getArticolValidation(articol.Id);
                const isImprumutat = validation?.Status === "Imprumutat";
                
                return (
                  <TableRow 
                    key={articol.Id} 
                    hover
                    sx={{
                      backgroundColor: isImprumutat ? "#fff3cd" : "inherit",
                    }}
                  >
                    <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, whiteSpace: 'normal', wordBreak: 'break-word' }}>{formatCostumeName(articol)}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{articol.Numar}</TableCell>
                    <TableCell sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}>{articol.Gen}</TableCell>
                    <TableCell>
                      {isImprumutat && validation?.ImprumutatDe ? (
                        <Typography 
                          variant="body2" 
                          color="error" 
                          sx={{ fontWeight: "bold", fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
                        >
                          Articol împrumutat de {validation.ImprumutatDe}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="success.main" sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                          Disponibil
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Box sx={{ display: "flex", flexDirection: { xs: 'column', sm: 'row' }, justifyContent: "flex-end", gap: 2 }}>
          <Button variant="outlined" onClick={onClose} fullWidth={isMobile}>
            Inchide
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={onConfirm}
            fullWidth={isMobile}
            disabled={hasImprumutatArticles}
          >
            Confirma Imprumut
          </Button>
        </Box>
      </Box>
    </Modal>
  );
};
