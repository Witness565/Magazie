import React, { useState, useContext } from "react";
import {
  Box,
  Typography,
  Chip,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useImprumuturi, useIsMobile } from "../hooks";
import { formatDate } from "../utils/dateFormatter";
import { Imprumut } from "../types";
import { TransferModal } from "./modals";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { ArticolContext } from "../context/ArticolContext";
import { ResponsiveDataGrid } from "./ResponsiveDataGrid";

export const ListaImprumuturi: React.FC = () => {
  const { userRole } = useContext(AuthContext);
  const { showToast } = useToast();
  const { denumireArticole } = useContext(ArticolContext);
  const isMobile = useIsMobile();
  const [searchQuery, setSearchQuery] = useState("");
  const [genFilter, setGenFilter] = useState<string>("Toate");
  const [numeFilter, setNumeFilter] = useState<string>("Toate");
  const [activeTab, setActiveTab] = useState(0);
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    pageSize: 10,
    page: 0,
  });

  const { imprumuturi, total, loading, refetch } = useImprumuturi(
    activeTab,
    searchQuery,
    genFilter,
    numeFilter,
    paginationModel.page + 1,
    paginationModel.pageSize
  );

  const handleTransferSuccess = (count: number, sourceName: string, destName: string) => {
    showToast(`Transfer realizat cu succes! ${count} articole transferate de la ${sourceName} la ${destName}.`, "success");
    refetch();
  };

  const allColumns: GridColDef<Imprumut>[] = [
    {
      field: "ArticolNume",
      headerName: "Nume Articol",
      flex: 1,
      minWidth: isMobile ? 120 : 150,
      sortable: true,
      filterable: false,
    },
    {
      field: "ArticolNumar",
      headerName: "Numar",
      width: isMobile ? 60 : 65,
      sortable: true,
      filterable: false,
    },
    {
      field: "ArticolGen",
      headerName: "Gen",
      width: isMobile ? 80 : 90,
      sortable: true,
      filterable: false,
    },
    {
      field: "ImprumutatDe",
      headerName: "Imprumutat De",
      flex: 1,
      minWidth: isMobile ? 120 : 150,
      sortable: true,
      filterable: false,
      valueGetter: (_value: any, row: Imprumut) => `${row.ImprumutatDeNume} ${row.ImprumutatDePrenume}`,
    },
    {
      field: "DataImprumut",
      headerName: "Data Imprumut",
      width: isMobile ? 100 : 140,
      sortable: true,
      filterable: false,
      valueFormatter: (value: any) => formatDate(value),
    },
    {
      field: "PredatDe",
      headerName: "Predat De",
      flex: 1,
      minWidth: isMobile ? 120 : 150,
      sortable: true,
      filterable: false,
      valueGetter: (_value: any, row: Imprumut) =>
        row.PredatDeNume && row.PredatDePrenume
          ? `${row.PredatDeNume} ${row.PredatDePrenume}`
          : "-",
    },
    {
      field: "DataPredare",
      headerName: "Data Predare",
      width: isMobile ? 100 : 140,
      sortable: true,
      filterable: false,
      valueFormatter: (value: any) => (value ? formatDate(value) : "-"),
    },
    {
      field: "Status",
      headerName: "Status",
      width: isMobile ? 90 : 110,
      sortable: true,
      filterable: false,
      renderCell: (params: GridRenderCellParams<Imprumut>) => (
        <Chip
          label={params.value}
          color={params.value === "Activ" ? "warning" : "success"}
          size="small"
        />
      ),
    },
  ];

  // Filter columns based on active tab
  const columns = activeTab === 0 
    ? allColumns.filter(col => col.field !== "DataPredare" && col.field !== "PredatDe")
    : allColumns;

  return (
    <Box sx={{ padding: { xs: 2, sm: 3 }, height: "calc(100vh - 100px)" }}>
      <Typography variant={isMobile ? 'h5' : 'h4'} component="h2" gutterBottom>
        Lista Împrumuturi
      </Typography>

      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        indicatorColor="primary"
        textColor="primary"
        variant={isMobile ? 'fullWidth' : 'standard'}
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label={isMobile ? 'Active' : 'Imprumuturi Active'} />
        <Tab label={isMobile ? 'Istoric' : 'Istoric Imprumuturi'} />
      </Tabs>

      {userRole === 'Admin' && activeTab === 0 && (
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<SwapHorizIcon />}
            onClick={() => setTransferModalOpen(true)}
            fullWidth={isMobile}
            size={isMobile ? 'medium' : 'large'}
          >
            Transfer Împrumuturi
          </Button>
        </Box>
      )}

      <Box sx={{ 
        mb: 3, 
        display: "flex", 
        flexDirection: { xs: 'column', sm: 'row' },
        gap: 2, 
        flexWrap: "wrap", 
        alignItems: { xs: 'stretch', sm: 'center' } 
      }}>
        <TextField
          placeholder="Caută după nume articol, număr, persoană sau status..."
          variant="outlined"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ minWidth: { xs: '100%', sm: '300px' }, flex: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        
        {activeTab === 0 && (
          <>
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
          </>
        )}
      </Box>

      <ResponsiveDataGrid
        rows={imprumuturi}
        columns={columns}
        loading={loading}
        paginationMode="server"
        rowCount={total}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[5, 10, 25, 50, 100]}
        disableRowSelectionOnClick
        getRowId={(row: Imprumut) => row.Id}
        sx={{
          bgcolor: "background.paper",
          "& .MuiDataGrid-cell:focus": {
            outline: "none",
          },
          "& .MuiDataGrid-row:hover": {
            backgroundColor: "action.hover",
          },
          "& .MuiDataGrid-columnHeaderTitle": {
            fontWeight: "bold",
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

      <TransferModal
        open={transferModalOpen}
        onClose={() => setTransferModalOpen(false)}
        onSuccess={handleTransferSuccess}
      />
    </Box>
  );
};
