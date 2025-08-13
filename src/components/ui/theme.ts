// src/components/ui/theme.ts
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        primary: {
            main: '#1976d2', // azul MUI
        },
        secondary: {
            main: '#f50057', // rosa
        },
        error: {
            main: '#d32f2f', // rojo estándar
            dark: '#b71c1c', // hover más oscuro
            contrastText: '#ffffff',
          },
        background: {
            default: '#f4f6f8',
        },
    },
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        fontSize: 18,
    

  },
});

export default theme;