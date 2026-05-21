import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Chip,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useMyCostume, useIsMobile } from "../hooks";
import { formatDate } from "../utils/dateFormatter";
import { Imprumut } from "../types";
import { ResponsiveDataGrid } from "../components/ResponsiveDataGrid";

const CostumeleMele: React.FC = () => {
  const isMobile = useIsMobile();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState(0);
  const [paginationModel, setPaginationModel] = useState({
    pageSize: isMobile ? 5 : 10,
    page: 0,
  });

  const { imprumuturi, total, loading } = useMyCostume(
    activeTab,
    searchQuery,
    paginationModel.page + 1,
    paginationModel.pageSize
  );

  // Filter columns based on active tab
  const columns = useMemo(() => {
    const allColumns: GridColDef<Imprumut>[] = [
      {
        field: "ArticolId",
        headerName: "ID Articol",
        width: 120,
        sortable: true,
        filterable: false,
      },
      {
        field: "ArticolNume",
        headerName: "Nume Articol",
        width: 180,
        sortable: true,
        filterable: false,
      },
      {
        field: "ArticolNumar",
        headerName: "Numar",
        width: 80,
        sortable: true,
        filterable: false,
      },
      {
        field: "ArticolGen",
        headerName: "Gen",
        width: 100,
        sortable: true,
        filterable: false,
        valueFormatter: (value: any) => value || "-",
      },
      {
        field: "DataImprumut",
        headerName: "Data Imprumut",
        width: 160,
        sortable: true,
        filterable: false,
        valueFormatter: (value: any) => formatDate(value),
      },
      {
        field: "DataPredare",
        headerName: "Data Predare",
        width: 140,
        sortable: true,
        filterable: false,
        valueFormatter: (value: any) => (value ? formatDate(value) : "-"),
      },
      {
        field: "PredatDe",
        headerName: "Predat De",
        flex: 1,
        minWidth: 150,
        sortable: true,
        filterable: false,
        valueGetter: (_value: any, row: Imprumut) =>
          row.PredatDeNume && row.PredatDePrenume
            ? `${row.PredatDeNume} ${row.PredatDePrenume}`
            : "-",
      },
      {
        field: "Status",
        headerName: "Status",
        width: 110,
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

    if (activeTab === 0) {
      // Borrowed items tab - exclude DataPredare and PredatDe columns
      return allColumns.filter(col => col.field !== "DataPredare" && col.field !== "PredatDe");
    }
    // Returned items tab - show all columns
    return allColumns;
  }, [activeTab]);

  return (
    <Box sx={{ padding: { xs: 2, sm: 3 }, height: "calc(100vh - 100px)" }}>
      <Typography variant="h4" component="h2" gutterBottom>
        Costumele Mele
      </Typography>

      <Tabs
        value={activeTab}
        onChange={(_, newValue) => setActiveTab(newValue)}
        indicatorColor="primary"
        textColor="primary"
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab label="Articole Imprumutate" />
        <Tab label="Articole Predate" />
      </Tabs>

      <Box sx={{ mb: 3, display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
        <TextField
          placeholder="Caută după nume articol, număr, gen sau status..."
          variant="outlined"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ width: "450px" }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <ResponsiveDataGrid
        rows={imprumuturi}
        columns={columns}
        loading={loading}
        paginationMode="server"
        rowCount={total}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        disableRowSelectionOnClick
        getRowId={(row: Imprumut) => row.Id}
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
    </Box>
  );
};

export default CostumeleMele;
