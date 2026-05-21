import React, { useState, useContext } from "react";
import {
  Box,
  Typography,
  Chip,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import StickyNote2Icon from "@mui/icons-material/StickyNote2";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useArticole, useIsMobile } from "../hooks";
import { formatDate } from "../utils/dateFormatter";
import { Articol } from "../types";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ArticolContext } from "../context/ArticolContext";
import { articolService } from "../services";
import { EditArticolModal, AddArticolModal } from "./modals";
import { ResponsiveDataGrid } from "./ResponsiveDataGrid";

interface MagazieProps {
  isAdmin?: boolean;
}

export const Magazie: React.FC<MagazieProps> = ({ isAdmin = true }) => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const { denumireArticole } = useContext(ArticolContext);
  const isMobile = useIsMobile();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Toate");
  const [genFilter, setGenFilter] = useState<string>("Toate");
  const [numeFilter, setNumeFilter] = useState<string>("Toate");
  const [paginationModel, setPaginationModel] = useState({
    pageSize: isMobile ? 5 : 10,
    page: 0,
  });
  
  const { articole, total, loading, refetch } = useArticole(
    statusFilter,
    genFilter,
    numeFilter,
    searchQuery,
    paginationModel.page + 1,
    paginationModel.pageSize
  );

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedArticol, setSelectedArticol] = useState<Articol | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [articleToDelete, setArticleToDelete] = useState<Articol | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleEdit = (articol: Articol) => {
    setSelectedArticol(articol);
    setEditModalOpen(true);
  };

  const handleSave = async (data: { Nume: string; Numar: number; Gen: string; Observatii?: string | null }) => {
    if (!authToken || !selectedArticol) return;

    setSaving(true);
    try {
      await articolService.updateArticol(authToken, selectedArticol.Id, data);
      showToast("Articol actualizat cu succes!", "success");
      setEditModalOpen(false);
      refetch();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Eroare la actualizarea articolului";
      showToast(errorMsg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (articol: Articol) => {
    setArticleToDelete(articol);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!authToken || !articleToDelete) return;

    setDeleting(true);
    try {
      await articolService.deleteArticol(authToken, articleToDelete.Id);
      showToast("Articol șters cu succes!", "success");
      setDeleteDialogOpen(false);
      setArticleToDelete(null);
      refetch();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Eroare la ștergerea articolului";
      showToast(errorMsg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteCancel = () => {
    if (!deleting) {
      setDeleteDialogOpen(false);
      setArticleToDelete(null);
    }
  };

  const handleAdd = async (data: { Id: string; Nume: string; Numar: number; Gen: string; Observatii?: string | null }) => {
    if (!authToken) return;

    setAdding(true);
    try {
      await articolService.createArticol(authToken, data);
      showToast("Articol adăugat cu succes!", "success");
      setAddModalOpen(false);
      refetch();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Eroare la adăugarea articolului";
      showToast(errorMsg, "error");
    } finally {
      setAdding(false);
    }
  };

  const columns: GridColDef<Articol>[] = [
    {
      field: "Id",
      headerName: "ID",
      width: 120,
      sortable: true,
      filterable: false,
    },
    {
      field: "Nume",
      headerName: "Nume Articol",
      flex: 1,
      minWidth: 200,
      sortable: true,
      filterable: false,
      renderCell: (params: GridRenderCellParams<Articol>) => (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <span>{params.value}</span>
          {params.row.Observatii ? (
            <Tooltip title={params.row.Observatii} arrow>
              <StickyNote2Icon fontSize="small" color="warning" sx={{ flexShrink: 0 }} />
            </Tooltip>
          ) : null}
        </Box>
      ),
    },
    {
      field: "Numar",
      headerName: "Numar",
      width: 100,
      sortable: true,
      filterable: false,
    },
    {
      field: "Gen",
      headerName: "Gen",
      width: 120,
      sortable: true,
      filterable: false,
    },
    {
      field: "Status",
      headerName: "Status",
      width: 130,
      sortable: true,
      filterable: false,
      renderCell: (params: GridRenderCellParams<Articol>) => (
        <Chip
          label={params.value}
          color={params.value === "Magazie" ? "success" : "warning"}
          size="small"
        />
      ),
    },
  ];

  // Add DataActualizare column only for admin users
  if (isAdmin) {
    columns.push({
      field: "DataActualizare",
      headerName: "Data Actualizare",
      width: 160,
      sortable: true,
      filterable: false,
      valueFormatter: (value: any) => formatDate(value),
    });
  }

  // Add actions column only for admin users
  if (isAdmin) {
    columns.push({
      field: "actions",
      headerName: "Acțiuni",
      width: 120,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams<Articol>) => (
        <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", height: "100%" }}>
          <Tooltip title="Editează articol" arrow>
            <IconButton
              color="primary"
              size="small"
              onClick={() => handleEdit(params.row)}
              aria-label="edit"
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Șterge articol" arrow>
            <IconButton
              color="error"
              size="small"
              onClick={() => handleDeleteClick(params.row)}
              aria-label="delete"
            >
              <DeleteIcon />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    });
  }

  return (
    <Box sx={{ padding: { xs: 2, sm: 3 }, height: "calc(100vh - 100px)" }}>
      <Box sx={{ 
        display: "flex", 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: "space-between", 
        alignItems: { xs: 'flex-start', sm: 'center' }, 
        mb: 3,
        gap: { xs: 2, sm: 0 },
      }}>
        <Typography variant="h4" component="h2">
          {isAdmin ? "Magazie" : "Magazie costume"}
        </Typography>
        {isAdmin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAddModalOpen(true)}
            fullWidth={isMobile}
          >
            Adaugă Articol
          </Button>
        )}
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Total articole: {total}
        </Typography>
        
        <Box sx={{ 
          display: "flex", 
          gap: 2, 
          flexDirection: { xs: 'column', sm: 'row' },
          flexWrap: "wrap", 
          alignItems: { xs: 'stretch', sm: 'center' },
        }}>
          <TextField
            placeholder="Caută după ID sau număr..."
            variant="outlined"
            size="small"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{ flex: { xs: 'auto', sm: 1 }, minWidth: { sm: "300px" } }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
          
          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
            <InputLabel id="status-filter-label">Status</InputLabel>
            <Select
              labelId="status-filter-label"
              id="status-filter"
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="Toate">Toate</MenuItem>
              <MenuItem value="Magazie">Magazie</MenuItem>
              <MenuItem value="Imprumutat">Imprumutat</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
            <InputLabel id="gen-filter-label">Gen</InputLabel>
            <Select
              labelId="gen-filter-label"
              id="gen-filter"
              value={genFilter}
              label="Gen"
              onChange={(e) => setGenFilter(e.target.value)}
            >
              <MenuItem value="Toate">Toate</MenuItem>
              <MenuItem value="Baiat">Băiat</MenuItem>
              <MenuItem value="Fata">Fată</MenuItem>
              <MenuItem value="Universal">Universal</MenuItem>
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
            <InputLabel id="nume-filter-label">Nume Articol</InputLabel>
            <Select
              labelId="nume-filter-label"
              id="nume-filter"
              value={numeFilter}
              label="Nume Articol"
              onChange={(e) => setNumeFilter(e.target.value)}
            >
              <MenuItem value="Toate">Toate</MenuItem>
              {denumireArticole.map((nume) => (
                <MenuItem key={nume} value={nume}>
                  {nume}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      <ResponsiveDataGrid
        rows={articole}
        columns={columns}
        loading={loading}
        paginationMode="server"
        rowCount={total}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={isMobile ? [5, 10, 25] : [5, 10, 25, 50, 100]}
        disableRowSelectionOnClick
        getRowId={(row: Articol) => row.Id}
        density={isMobile ? 'compact' : 'standard'}
        sx={{
          bgcolor: "background.paper",
          minHeight: { xs: 300, sm: 400 },
          "& .MuiDataGrid-cell": {
            fontSize: { xs: '0.875rem', sm: '1rem' },
          },
          "& .MuiDataGrid-cell:focus": {
            outline: "none",
          },
          "& .MuiDataGrid-row:hover": {
            backgroundColor: "action.hover",
          },
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: "bold",
            fontSize: { xs: '0.875rem', sm: '1rem' },
          },
          "& .MuiDataGrid-columnHeaders": {
            position: 'sticky',
            top: 0,
            zIndex: 1,
          },
        }}
        localeText={{
          toolbarDensity: "Densitate",
          toolbarDensityLabel: "Densitate",
          toolbarDensityCompact: "Compact",
          toolbarDensityStandard: "Standard",
          toolbarDensityComfortable: "Confortabil",
          toolbarColumns: "Coloane",
          toolbarColumnsLabel: "Selecteaza coloane",
          toolbarFilters: "Filtre",
          toolbarFiltersLabel: "Arata filtre",
          toolbarFiltersTooltipHide: "Ascunde filtre",
          toolbarFiltersTooltipShow: "Arata filtre",
          toolbarExport: "Export",
          toolbarExportLabel: "Export",
          toolbarExportCSV: "Download ca CSV",
          toolbarExportPrint: "Print",
          toolbarQuickFilterPlaceholder: "Caută...",
          columnMenuLabel: "Meniu",
          columnMenuShowColumns: "Arata coloane",
          columnMenuFilter: "Filtru",
          columnMenuHideColumn: "Ascunde",
          columnMenuUnsort: "Anulare sortare",
          columnMenuSortAsc: "Sortare crescatoare",
          columnMenuSortDesc: "Sortare descrescatoare",
          footerRowSelected: (count: number) => `${count} randuri selectate`,
          footerTotalRows: "Total randuri:",
          noRowsLabel: "Nu exista date",
        }}
      />

      {isAdmin && (
        <>
          <EditArticolModal
            open={editModalOpen}
            onClose={() => setEditModalOpen(false)}
            onSave={handleSave}
            articol={selectedArticol}
            saving={saving}
          />

          <Dialog
            open={deleteDialogOpen}
            onClose={handleDeleteCancel}
            aria-labelledby="alert-dialog-title"
            aria-describedby="alert-dialog-description"
          >
            <DialogTitle id="alert-dialog-title">
              Confirmare ștergere articol
            </DialogTitle>
            <DialogContent>
              <DialogContentText id="alert-dialog-description">
                Ești sigur că vrei să ștergi articolul <strong>{articleToDelete?.Nume}</strong> (Număr: {articleToDelete?.Numar})?
                <br />
                <br />
                Această acțiune nu poate fi anulată.
              </DialogContentText>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDeleteCancel} disabled={deleting}>
                Anulează
              </Button>
              <Button
                onClick={handleDeleteConfirm}
                color="error"
                variant="contained"
                disabled={deleting}
                autoFocus
              >
                {deleting ? "Ștergere..." : "Șterge"}
              </Button>
            </DialogActions>
          </Dialog>

          <AddArticolModal
            open={addModalOpen}
            onClose={() => setAddModalOpen(false)}
            onSave={handleAdd}
            saving={adding}
          />
        </>
      )}
    </Box>
  );
};
