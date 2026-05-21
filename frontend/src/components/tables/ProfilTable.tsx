import React, { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Box,
} from "@mui/material";
import { Profil } from "../../types";
import { useIsMobile } from "../../hooks";

interface ProfilTableProps {
  profiles: Profil[];
  onSelectProfile: (profile: Profil) => void;
}

export const ProfilTable: React.FC<ProfilTableProps> = ({ profiles, onSelectProfile }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const isMobile = useIsMobile();

  const filteredProfiles = useMemo(() => {
    if (!searchTerm.trim()) {
      return profiles;
    }

    const lowerSearchTerm = searchTerm.toLowerCase();
    return profiles.filter((profile) => {
      const fullName = `${profile.Nume} ${profile.Prenume}`.toLowerCase();
      const numarCostum = profile.NumarCostum?.toString().toLowerCase() || "";
      const tipUtilizator = profile.TipUtilizator?.toLowerCase() || "";

      return (
        fullName.includes(lowerSearchTerm) ||
        numarCostum.includes(lowerSearchTerm) ||
        tipUtilizator.includes(lowerSearchTerm)
      );
    });
  }, [profiles, searchTerm]);

  return (
    <Box sx={{ margin: { xs: '10px 0', sm: '20px auto' }, width: { xs: '100%', sm: '80%' } }}>
      <TextField
        fullWidth
        variant="outlined"
        placeholder="Caută după nume, prenume, număr costum sau tip utilizator..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        size={isMobile ? 'small' : 'medium'}
        sx={{ marginBottom: 2 }}
      />
      
      <TableContainer 
        component={Paper} 
        sx={{ 
          maxHeight: 400, 
          overflowY: "auto",
          overflowX: "auto",
          maxWidth: '100%'
        }}
      >
        <Table stickyHeader size={isMobile ? 'small' : 'medium'}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ minWidth: isMobile ? 120 : 'auto' }}><strong>Nume & Prenume</strong></TableCell>
              <TableCell sx={{ minWidth: isMobile ? 80 : 'auto' }}><strong>Numar Costum</strong></TableCell>
              <TableCell sx={{ minWidth: isMobile ? 100 : 'auto' }}><strong>Tip Utilizator</strong></TableCell>
              <TableCell sx={{ minWidth: isMobile ? 120 : 'auto' }}><strong>Actiuni</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredProfiles.map((utilizator: Profil) => (
              <TableRow key={utilizator.Id} hover>
                <TableCell>{utilizator.Nume + " " + utilizator.Prenume}</TableCell>
                <TableCell>{utilizator.NumarCostum}</TableCell>
                <TableCell>{utilizator.TipUtilizator}</TableCell>
                <TableCell>
                  <Button
                    variant="contained"
                    onClick={() => onSelectProfile(utilizator)}
                    size={isMobile ? 'small' : 'medium'}
                    fullWidth={isMobile}
                  >
                    Selecteaza
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filteredProfiles.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  Nu s-au găsit utilizatori
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
