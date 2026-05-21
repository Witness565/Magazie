import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useThemeMode } from '../context/ThemeContext';
import { authService } from '../services';
import { 
    Box, 
    TextField, 
    Button, 
    Typography, 
    Container, 
    Card, 
    CardContent,
    InputAdornment,
    IconButton,
    CircularProgress,
    useTheme,
    useMediaQuery,
    Fade,
} from '@mui/material';
import { Visibility, VisibilityOff, Brightness4, Brightness7 } from '@mui/icons-material';

const Login: React.FC = () => {
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(false);
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [fieldErrors, setFieldErrors] = useState<{ username?: string; password?: string }>({});
    const { setTokens } = useContext(AuthContext);
    const { showToast } = useToast();
    const { mode, toggleTheme } = useThemeMode();
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const validateFields = () => {
        const errors: { username?: string; password?: string } = {};
        
        if (!username.trim()) {
            errors.username = 'Username-ul este obligatoriu';
        }
        
        if (!password) {
            errors.password = 'Parola este obligatorie';
        }
        
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleLogin = async () => {
        if (!validateFields()) {
            showToast('Va rugam completati toate campurile', 'warning');
            return;
        }

        try {
            setLoading(true);
            const response = await authService.login({ username, password });
            setTokens(response);
            showToast('Autentificare reusita!', 'success');
            
            if (response.role === 'Admin') {
                navigate('/admin');
            } else {
                navigate('/utilizator');
            }
        } catch (error: any) {
            console.error('Login error:', error);
            const errorMessage = error.response?.data?.msg || 'Autentificare esuata';
            showToast(errorMessage, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: mode === 'light'
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'linear-gradient(135deg, #1a237e 0%, #311b92 100%)',
                padding: { xs: 2, sm: 3 },
            }}
        >
            <Container maxWidth="sm">
                <Fade in timeout={600}>
                    <Card
                        elevation={8}
                        sx={{
                            borderRadius: { xs: 3, sm: 4 },
                            overflow: 'visible',
                        }}
                    >
                        <CardContent
                            sx={{
                                padding: { xs: 3, sm: 4, md: 5 },
                            }}
                        >
                            {/* Theme Toggle */}
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
                                <IconButton onClick={toggleTheme} color="default">
                                    {mode === 'dark' ? <Brightness7 /> : <Brightness4 />}
                                </IconButton>
                            </Box>

                            {/* Logo/Title Section */}
                            <Box sx={{ textAlign: 'center', mb: 4 }}>
                                <Typography 
                                    variant={isMobile ? 'h5' : 'h4'} 
                                    component="h1" 
                                    gutterBottom
                                    sx={{ 
                                        fontWeight: 600,
                                        color: 'primary.main',
                                        mb: 1,
                                    }}
                                >
                                    La tanti Mariana
                                </Typography>
                                <Typography 
                                    variant="body2" 
                                    color="text.secondary"
                                    sx={{ fontSize: { xs: '0.875rem', sm: '1rem' } }}
                                >
                                    Magazie - Doina Timișului
                                </Typography>
                            </Box>

                            {/* Login Form */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: { xs: 2.5, sm: 3 },
                                }}
                            >
                                <TextField
                                    fullWidth
                                    type="text"
                                    label="Username"
                                    value={username}
                                    onChange={(e) => {
                                        setUsername(e.target.value);
                                        setFieldErrors((prev) => ({ ...prev, username: undefined }));
                                    }}
                                    variant="outlined"
                                    autoComplete="username"
                                    error={!!fieldErrors.username}
                                    helperText={fieldErrors.username}
                                    disabled={loading}
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize: { xs: '1rem', sm: '1rem' },
                                        },
                                    }}
                                />
                                
                                <TextField
                                    fullWidth
                                    type={showPassword ? 'text' : 'password'}
                                    label="Parolă"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setFieldErrors((prev) => ({ ...prev, password: undefined }));
                                    }}
                                    variant="outlined"
                                    autoComplete="current-password"
                                    error={!!fieldErrors.password}
                                    helperText={fieldErrors.password}
                                    disabled={loading}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    onMouseDown={(e) => e.preventDefault()}
                                                    edge="end"
                                                    disabled={loading}
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        '& .MuiInputBase-root': {
                                            fontSize: { xs: '1rem', sm: '1rem' },
                                        },
                                    }}
                                />

                                <Button
                                    fullWidth
                                    variant="contained"
                                    onClick={handleLogin}
                                    size="large"
                                    disabled={loading}
                                    sx={{
                                        py: { xs: 1.5, sm: 1.75 },
                                        fontSize: { xs: '1rem', sm: '1.125rem' },
                                        fontWeight: 600,
                                        boxShadow: 2,
                                        '&:hover': {
                                            boxShadow: 4,
                                        },
                                    }}
                                >
                                    {loading ? (
                                        <>
                                            <CircularProgress size={24} color="inherit" sx={{ mr: 1 }} />
                                            Se încarcă...
                                        </>
                                    ) : (
                                        'Autentificare'
                                    )}
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Fade>
            </Container>
        </Box>
    );
};

export default Login;
