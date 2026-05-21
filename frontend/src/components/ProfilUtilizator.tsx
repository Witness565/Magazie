import React, { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { utilizatorService, UtilizatorCuProfil } from '../services/utilizatorService';
import { EditMyProfileModal, ChangePasswordModal } from './modals';
import { 
    Box, 
    Typography, 
    Paper, 
    CircularProgress, 
    Alert,
    Button 
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import { useIsMobile } from '../hooks';

export const ProfilUtilizator: React.FC = () => {
    const { authToken } = useContext(AuthContext);
    const { showToast } = useToast();
    const isMobile = useIsMobile();
    const [user, setUser] = useState<UtilizatorCuProfil | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
    const [saving, setSaving] = useState<boolean>(false);
    const [changePasswordModalOpen, setChangePasswordModalOpen] = useState<boolean>(false);
    const [changingPassword, setChangingPassword] = useState<boolean>(false);

    const fetchUserData = useCallback(async () => {
        if (!authToken) {
            setError('Token de autentificare lipsește');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const data = await utilizatorService.getCurrentUser(authToken);
            setUser(data);
        } catch (err: any) {
            const errorMsg = err.response?.data?.msg || 'Eroare la încărcarea datelor profilului';
            setError(errorMsg);
            showToast(errorMsg, 'error');
        } finally {
            setLoading(false);
        }
    }, [authToken, showToast]);

    useEffect(() => {
        fetchUserData();
    }, [fetchUserData]);

    const handleEditProfile = () => {
        setEditModalOpen(true);
    };

    const handleCloseEditModal = () => {
        setEditModalOpen(false);
    };

    const handleSaveProfile = async (data: {
        Nume: string;
        Prenume: string;
        Email: string;
        Telefon: string;
    }) => {
        if (!authToken) {
            showToast('Token de autentificare lipsește', 'error');
            return;
        }

        try {
            setSaving(true);
            await utilizatorService.updateMyProfile(authToken, data);
            showToast('Profilul a fost actualizat cu succes', 'success');
            setEditModalOpen(false);
            await fetchUserData(); // Refresh user data
        } catch (err: any) {
            const errorMsg = err.response?.data?.msg || 'Eroare la actualizarea profilului';
            showToast(errorMsg, 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleChangePassword = () => {
        setChangePasswordModalOpen(true);
    };

    const handleCloseChangePasswordModal = () => {
        setChangePasswordModalOpen(false);
    };

    const handleSavePassword = async (data: {
        currentPassword?: string;
        newPassword: string;
        forgotPassword: boolean;
    }) => {
        if (!authToken) {
            showToast('Token de autentificare lipsește', 'error');
            return;
        }

        try {
            setChangingPassword(true);
            await utilizatorService.changeMyPassword(authToken, data);
            showToast('Parola a fost schimbată cu succes', 'success');
            setChangePasswordModalOpen(false);
        } catch (err: any) {
            const errorMsg = err.response?.data?.msg || 'Eroare la schimbarea parolei';
            showToast(errorMsg, 'error');
        } finally {
            setChangingPassword(false);
        }
    };

    const displayValue = (value: any): string => {
        if (value === null || value === undefined || value === '') {
            return '-';
        }
        return String(value);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                <Box sx={{ textAlign: 'center' }}>
                    <CircularProgress />
                    <Typography sx={{ mt: 2 }}>Se încarcă...</Typography>
                </Box>
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ padding: { xs: 2, sm: 3, md: 4 } }}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    if (!user) {
        return (
            <Box sx={{ padding: { xs: 2, sm: 3, md: 4 } }}>
                <Alert severity="warning">Datele utilizatorului nu sunt disponibile</Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ padding: { xs: 2, sm: 3, md: 4 }, height: 'calc(100vh - 100px)' }}>
            <Box sx={{ 
                display: 'flex', 
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between', 
                alignItems: { xs: 'stretch', sm: 'center' }, 
                mb: { xs: 2, sm: 3 },
                gap: 2
            }}>
                <Typography variant={isMobile ? 'h5' : 'h4'} component="h2">
                    Profilul Meu
                </Typography>
                <Box sx={{ 
                    display: 'flex', 
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: { xs: 1, sm: 2 } 
                }}>
                    <Button
                        variant="outlined"
                        color="primary"
                        startIcon={<VpnKeyIcon />}
                        onClick={handleChangePassword}
                        fullWidth={isMobile}
                    >
                        Schimbă Parola
                    </Button>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={<EditIcon />}
                        onClick={handleEditProfile}
                        fullWidth={isMobile}
                    >
                        Editează Profilul
                    </Button>
                </Box>
            </Box>

            <Paper elevation={3} sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 3 } }}>
                    {/* Row 1 */}
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 3 } }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Nume Utilizator
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                {displayValue(user.NumeUtilizator)}
                            </Typography>
                        </Box>
                        {!isMobile && <Box sx={{ flex: 1 }}></Box>}
                    </Box>

                    {/* Row 2 */}
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 3 } }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Nume
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                {displayValue(user.Nume)}
                            </Typography>
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Prenume
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                {displayValue(user.Prenume)}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Row 3 */}
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 3 } }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Email
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 'medium', wordBreak: 'break-word' }}>
                                {displayValue(user.Email)}
                            </Typography>
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Telefon
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                {displayValue(user.Telefon)}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Row 4 */}
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: { xs: 2, sm: 3 } }}>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Număr Costum
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                {displayValue(user.NumarCostum)}
                            </Typography>
                        </Box>
                        <Box sx={{ flex: 1 }}>
                            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                                Tip Utilizator
                            </Typography>
                            <Typography variant="body1" sx={{ fontWeight: 'medium' }}>
                                {displayValue(user.TipUtilizator)}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Paper>

            <EditMyProfileModal
                open={editModalOpen}
                onClose={handleCloseEditModal}
                onSave={handleSaveProfile}
                profileData={user ? {
                    Nume: user.Nume,
                    Prenume: user.Prenume,
                    Email: user.Email,
                    Telefon: user.Telefon
                } : null}
                saving={saving}
            />

            <ChangePasswordModal
                open={changePasswordModalOpen}
                onClose={handleCloseChangePasswordModal}
                onSave={handleSavePassword}
                saving={changingPassword}
            />
        </Box>
    );
};
