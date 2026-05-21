import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { ArticolScanat } from "../../types";
import { useIsMobile } from "../../hooks";
import { formatCostumeName } from "../../utils";

interface ScannedArticlesTableProps {
  articles: ArticolScanat[];
  onRemoveArticle: (id: string) => void;
}

export const ScannedArticlesTable: React.FC<ScannedArticlesTableProps> = ({
  articles,
  onRemoveArticle,
}) => {
  const isMobile = useIsMobile();
  
  return (
    <TableContainer 
      component={Paper} 
      sx={{ 
        margin: { xs: '10px 0', sm: '20px auto' }, 
        width: { xs: '100%', sm: '80%' },
        maxWidth: '100%',
        overflowX: 'auto'
      }}
    >
      <Table size={isMobile ? 'small' : 'medium'}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ minWidth: isMobile ? 100 : 'auto' }}><strong>Nume Articol</strong></TableCell>
            <TableCell sx={{ minWidth: isMobile ? 60 : 'auto' }}><strong>Numar Articol</strong></TableCell>
            <TableCell sx={{ minWidth: isMobile ? 60 : 'auto' }}><strong>Gen</strong></TableCell>
            <TableCell sx={{ minWidth: isMobile ? 80 : 'auto' }}><strong>Actiuni</strong></TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {articles.map((articol: ArticolScanat) => (
            <TableRow key={articol.Id} hover>
              <TableCell sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>{formatCostumeName(articol)}</TableCell>
              <TableCell>{articol.Numar}</TableCell>
              <TableCell>{articol.Gen}</TableCell>
              <TableCell>
                <IconButton
                  color="error"
                  size={isMobile ? 'small' : 'medium'}
                  onClick={() => onRemoveArticle(articol.Id)}
                >
                  <DeleteIcon fontSize={isMobile ? 'small' : 'medium'} />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
          {articles.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} align="center">
                Nu sunt articole scanate
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
