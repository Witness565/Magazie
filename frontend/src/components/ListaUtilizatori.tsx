import React, { useState, useEffect, useContext } from "react";
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
} from "@mui/material";
import { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { AuthContext } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { utilizatorService, UtilizatorCuProfil } from "../services";
import { EditUtilizatorModal } from "./modals/EditUtilizatorModal";
import { AddUtilizatorModal } from "./modals/AddUtilizatorModal";
import { ResponsiveDataGrid } from "./ResponsiveDataGrid";
import { useIsMobile } from "../hooks";

export const ListaUtilizatori: React.FC = () => {
  const { authToken } = useContext(AuthContext);
  const { showToast } = useToast();
  const isMobile = useIsMobile();
  const [users, setUsers] = useState<UtilizatorCuProfil[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [detailsDialogOpen, setDetailsDialogOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<UtilizatorCuProfil | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUserForEdit, setSelectedUserForEdit] = useState<UtilizatorCuProfil | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UtilizatorCuProfil | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [adding, setAdding] = useState(false);

  const fetchUsers = async (search: string = "") => {
    if (!authToken) return;

    try {
      setLoading(true);
      const data = await utilizatorService.getUsersWithProfiles(authToken, search);
      setUsers(data);
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Eroare la încărcarea utilizatorilor";
      showToast(errorMsg, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(searchQuery);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken, searchQuery]);

  const handleViewDetails = (user: UtilizatorCuProfil) => {
    setSelectedUser(user);
    setDetailsDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailsDialogOpen(false);
    setSelectedUser(null);
  };

  const handleEdit = (user: UtilizatorCuProfil) => {
    setSelectedUserForEdit(user);
    setEditModalOpen(true);
  };

  const handleSave = async (data: {
    NumeUtilizator: string;
    Rol: string;
    Nume: string;
    Prenume: string;
    Email: string;
    Telefon: string;
    TipUtilizator: string;
    NumarCostum: number;
  }) => {
    if (!authToken || !selectedUserForEdit) return;

    setSaving(true);
    try {
      await utilizatorService.updateUser(authToken, selectedUserForEdit.Id, data);
      showToast("Utilizator actualizat cu succes!", "success");
      setEditModalOpen(false);
      fetchUsers();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Eroare la actualizarea utilizatorului";
      showToast(errorMsg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (user: UtilizatorCuProfil) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete || !authToken) return;

    try {
      setDeleting(true);
      await utilizatorService.deleteUser(authToken, userToDelete.Id);
      showToast("Utilizator șters cu succes", "success");
      setDeleteDialogOpen(false);
      setUserToDelete(null);
      await fetchUsers();
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Eroare la ștergerea utilizatorului";
      showToast(errorMsg, "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setDeleteDialogOpen(false);
    setUserToDelete(null);
  };

  const handleAdd = async (data: {
    NumeUtilizator?: string;
    Password?: string;
    Rol?: string;
    Nume: string;
    Prenume: string;
    Email: string;
    Telefon: string;
    TipUtilizator: string;
    NumarCostum: number;
    createUserAccount: boolean;
  }) => {
    if (!authToken) return;

    setAdding(true);
    try {
      await utilizatorService.createUser(authToken, data);
      const successMsg = data.createUserAccount 
        ? "Utilizator creat cu succes!" 
        : "Profil creat cu succes!";
      showToast(successMsg, "success");
      setAddModalOpen(false);
      fetchUsers(searchQuery);
    } catch (error: any) {
      const errorMsg = error.response?.data?.msg || "Eroare la crearea utilizatorului";
      showToast(errorMsg, "error");
    } finally {
      setAdding(false);
    }
  };

  const columns: GridColDef<UtilizatorCuProfil>[] = [
    {
      field: "Nume",
      headerName: "Nume",
      flex: 1,
      minWidth: isMobile ? 100 : 150,
      sortable: true,
    },
    {
      field: "Prenume",
      headerName: "Prenume",
      flex: 1,
      minWidth: isMobile ? 100 : 150,
      sortable: true,
    },
    {
      field: "NumarCostum",
      headerName: "Număr Costum",
      width: isMobile ? 120 : 150,
      sortable: true,
      type: "number",
      align: "left",
      headerAlign: "left",
    },
    {
      field: "actions",
      headerName: "Acțiuni",
      width: isMobile ? 120 : 150,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams<UtilizatorCuProfil>) => (
        <Box sx={{ display: "flex", gap: 0.5, alignItems: "center", height: "100%" }}>
          <Tooltip title="Vezi detalii" arrow>
            <IconButton
              color="default"
              size="small"
              onClick={() => handleViewDetails(params.row)}
              aria-label="view details"
            >
              <VisibilityIcon fontSize={isMobile ? 'small' : 'medium'} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Editează" arrow>
            <IconButton
              color="primary"
              size="small"
              onClick={() => handleEdit(params.row)}
              aria-label="edit"
            >
              <EditIcon fontSize={isMobile ? 'small' : 'medium'} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Șterge" arrow>
            <IconButton
              color="error"
              size="small"
              onClick={() => handleDelete(params.row)}
              aria-label="delete"
            >
              <DeleteIcon fontSize={isMobile ? 'small' : 'medium'} />
            </IconButton>
          </Tooltip>
        </Box>
      ),
    },
  ];

  return (
    <Box sx={{ padding: { xs: 2, sm: 3 }, height: "calc(100vh - 100px)" }}>
      <Box sx={{ 
        display: "flex", 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: "space-between", 
        alignItems: { xs: 'stretch', sm: 'center' }, 
        mb: 3,
        gap: 2
      }}>
        <Typography variant={isMobile ? 'h5' : 'h4'} component="h2">
          Administrare Utilizatori
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setAddModalOpen(true)}
          fullWidth={isMobile}
        >
          Adaugă Utilizator
        </Button>
      </Box>

      <Box sx={{ 
        mb: 3, 
        display: "flex", 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: "space-between", 
        alignItems: { xs: 'stretch', sm: 'center' },
        gap: 2
      }}>
        <Typography variant="body1" color="text.secondary">
          Total utilizatori: {users.length}
        </Typography>
        
        <TextField
          placeholder="Caută după nume, prenume sau număr costum..."
          variant="outlined"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          sx={{ width: { xs: '100%', sm: '450px' } }}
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
        rows={users}
        columns={columns}
        loading={loading}
        disableRowSelectionOnClick
        getRowId={(row: UtilizatorCuProfil) => row.Id}
        initialState={{
          pagination: {
            paginationModel: { pageSize: 25 },
          },
        }}
        pageSizeOptions={[10, 25, 50, 100]}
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
          noRowsLabel: "Nu există utilizatori",
          footerRowSelected: (count: number) => `${count} rânduri selectate`,
          footerTotalRows: "Total rânduri:",
        }}
      />

      {/* Details Dialog */}
      <Dialog
        open={detailsDialogOpen}
        onClose={handleCloseDetails}
        maxWidth="sm"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>Detalii Utilizator</DialogTitle>
        <DialogContent dividers>
          {selectedUser && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Nume Utilizator
                </Typography>
                <Typography variant="body1">
                  {selectedUser.NumeUtilizator || "N/A"}
                </Typography>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Rol
                </Typography>
                <Typography variant="body1">
                  {selectedUser.Rol || "N/A"}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Nume
                  </Typography>
                  <Typography variant="body1">
                    {selectedUser.Nume || "N/A"}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Prenume
                  </Typography>
                  <Typography variant="body1">
                    {selectedUser.Prenume || "N/A"}
                  </Typography>
                </Box>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Email
                </Typography>
                <Typography variant="body1" sx={{ wordBreak: 'break-word' }}>
                  {selectedUser.Email || "N/A"}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Telefon
                  </Typography>
                  <Typography variant="body1">
                    {selectedUser.Telefon || "N/A"}
                  </Typography>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">
                    Număr Costum
                  </Typography>
                  <Typography variant="body1">
                    {selectedUser.NumarCostum || "N/A"}
                  </Typography>
                </Box>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">
                  Tip Utilizator
                </Typography>
                <Typography variant="body1">
                  {selectedUser.TipUtilizator || "N/A"}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
          <Button onClick={handleCloseDetails} variant="contained" fullWidth={isMobile}>
            Închide
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Modal */}
      <EditUtilizatorModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        onSave={handleSave}
        utilizator={selectedUserForEdit}
        saving={saving}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCancelDelete}
        maxWidth="xs"
        fullWidth
        fullScreen={isMobile}
      >
        <DialogTitle>Confirmare Ștergere</DialogTitle>
        <DialogContent>
          <Typography>
            Ești sigur că vrei să ștergi utilizatorul{" "}
            <strong>
              {userToDelete?.Nume} {userToDelete?.Prenume}
            </strong>
            ?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            Această acțiune poate fi reversată doar de către un administrator de bază de date.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ flexDirection: { xs: 'column-reverse', sm: 'row' }, gap: { xs: 1, sm: 0 } }}>
          <Button onClick={handleCancelDelete} disabled={deleting} fullWidth={isMobile}>
            Anulează
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={deleting}
            fullWidth={isMobile}
          >
            {deleting ? "Ștergere..." : "Șterge"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Modal */}
      <AddUtilizatorModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleAdd}
        saving={adding}
      />
    </Box>
  );
};
