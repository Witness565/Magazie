// frontend/src/pages/AdminDashboard.tsx

import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { ImprumutaCostum } from '../components/ImprumutaCostum';
import { PredaCostum } from '../components/PredaCostum';
import { ListaImprumuturi } from '../components/ListaImprumuturi';
import { Magazie } from '../components/Magazie';
import { ListaUtilizatori } from '../components/ListaUtilizatori';
import { ProfilUtilizator } from '../components/ProfilUtilizator';
import CostumeleMele from './CostumeleMele';
import { 
    Box, 
    Drawer, 
    List, 
    ListItem, 
    ListItemButton, 
    ListItemText, 
    Typography, 
    Button, 
    Divider, 
    ListItemIcon, 
    IconButton, 
    AppBar, 
    Toolbar,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { 
    AssignmentReturn, 
    Logout, 
    Menu as MenuIcon, 
    ListAlt, 
    Inventory, 
    People, 
    AccountCircle,
    Brightness4,
    Brightness7,
    CheckroomOutlined,
    LocalMall,
} from '@mui/icons-material';

const drawerWidth = 280;

const AdminDashboard: React.FC = () => {
    const { logout, userRole } = useContext(AuthContext);
    const { mode, toggleTheme } = useThemeMode();
    const navigate = useNavigate();
    const location = useLocation();
    const [drawerOpen, setDrawerOpen] = useState<boolean>(true);
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    
    // Get current page from URL
    const selectedPage = location.pathname.split('/')[2] || 'profil';

    const isAdmin = userRole === 'Admin';

    // On mobile, close drawer by default
    React.useEffect(() => {
        if (isMobile) {
            setDrawerOpen(false);
        } else {
            setDrawerOpen(true);
        }
    }, [isMobile]);

    const handleDrawerToggle = () => {
        setDrawerOpen(!drawerOpen);
    };

    const handleMenuItemClick = (page: string) => {
        navigate(`/admin/${page}`);
        // Close drawer on mobile after selection
        if (isMobile) {
            setDrawerOpen(false);
        }
    };

    const renderContent = () => {
        switch (selectedPage) {
            case 'profil':
                return (
                    <ProfilUtilizator/>
                );
            case 'costumele-mele':
                return (
                    <CostumeleMele />
                );
            case 'imprumuta':
                return (
                    <ImprumutaCostum/>
                );
            case 'preda':
                return (
                   <PredaCostum/>
                );
            case 'imprumuturi':
                return (
                   <ListaImprumuturi/>
                );
            case 'magazie':
                return (
                   <Magazie isAdmin={isAdmin} />
                );
            case 'users':
                return (
                   <ListaUtilizatori/>
                );
            default:
                return <div>Select a page</div>;
        }
    };

    return (
        <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            <AppBar
                position="fixed"
                sx={{
                    zIndex: (theme) => theme.zIndex.drawer + 1,
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        onClick={handleDrawerToggle}
                        edge="start"
                        sx={{ mr: 2 }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
                        Magazie Smart
                    </Typography>
                    <IconButton color="inherit" onClick={toggleTheme} sx={{ ml: 1 }}>
                        {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
                    </IconButton>
                </Toolbar>
            </AppBar>
            {/* Left menu */}
            <Drawer
                variant={isMobile ? 'temporary' : 'persistent'}
                open={drawerOpen}
                onClose={isMobile ? handleDrawerToggle : undefined}
                ModalProps={{
                    keepMounted: true, // Better mobile performance
                }}
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                    },
                }}
            >
                <Toolbar />
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        height: '100%',
                        overflow: 'auto',
                    }}
                >
                    {/* Menu Items */}
                    <List sx={{ flexGrow: 1, padding: 2 }}>
                        <ListItem disablePadding sx={{ marginBottom: 1 }}>
                            <ListItemButton
                                onClick={() => handleMenuItemClick('profil')}
                                selected={selectedPage === 'profil'}
                            >
                                <ListItemIcon>
                                    <AccountCircle />
                                </ListItemIcon>
                                <ListItemText primary="Profilul meu" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding sx={{ marginBottom: 1 }}>
                            <ListItemButton
                                onClick={() => handleMenuItemClick('costumele-mele')}
                                selected={selectedPage === 'costumele-mele'}
                            >
                                <ListItemIcon>
                                    <CheckroomOutlined />
                                </ListItemIcon>
                                <ListItemText primary="Costumele mele" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding sx={{ marginBottom: 1 }}>
                            <ListItemButton
                                onClick={() => handleMenuItemClick('imprumuta')}
                                selected={selectedPage === 'imprumuta'}
                            >
                                <ListItemIcon>
                                    <LocalMall />
                                </ListItemIcon>
                                <ListItemText primary="Imprumuta costum" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding sx={{ marginBottom: 1 }}>
                            <ListItemButton
                                onClick={() => handleMenuItemClick('preda')}
                                selected={selectedPage === 'preda'}
                            >
                                <ListItemIcon>
                                    <AssignmentReturn />
                                </ListItemIcon>
                                <ListItemText primary="Preda costum" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding sx={{ marginBottom: 1 }}>
                            <ListItemButton
                                onClick={() => handleMenuItemClick('imprumuturi')}
                                selected={selectedPage === 'imprumuturi'}
                            >
                                <ListItemIcon>
                                    <ListAlt />
                                </ListItemIcon>
                                <ListItemText primary="Lista împrumuturi" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding>
                            <ListItemButton
                                onClick={() => handleMenuItemClick('magazie')}
                                selected={selectedPage === 'magazie'}
                            >
                                <ListItemIcon>
                                    <Inventory />
                                </ListItemIcon>
                                <ListItemText primary="Magazie costume" />
                            </ListItemButton>
                        </ListItem>
                        <ListItem disablePadding sx={{ marginTop: 1 }}>
                            <ListItemButton
                                onClick={() => handleMenuItemClick('users')}
                                selected={selectedPage === 'users'}
                            >
                                <ListItemIcon>
                                    <People />
                                </ListItemIcon>
                                <ListItemText primary="Lista utilizatori" />
                            </ListItemButton>
                        </ListItem>
                    </List>
                    
                    <Divider />
                    
                    {/* Logout Button */}
                    <Box sx={{ padding: 2 }}>
                        <Button
                            variant="outlined"
                            onClick={logout}
                            fullWidth
                            startIcon={<Logout />}
                            sx={{
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 'bold',
                            }}
                        >
                            Deconectare
                        </Button>
                    </Box>
                </Box>
            </Drawer>
            {/* Main content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    padding: { xs: 2, sm: 3 },
                    transition: theme.transitions.create('margin', {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                    marginLeft: isMobile ? 0 : (drawerOpen ? 0 : `-${drawerWidth}px`),
                    width: isMobile ? '100%' : `calc(100% - ${drawerOpen ? drawerWidth : 0}px)`,
                    height: '100vh',
                    overflow: 'auto',
                }}
            >
                <Toolbar />
                {renderContent()}
            </Box>
        </Box>
    );
};

export default AdminDashboard;
