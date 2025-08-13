    import React, { createContext, useState, ReactNode, useContext } from "react";
    import { Snackbar, Alert } from "@mui/material";

    type NotificationContextType = {
    showMessage: (msg: string, severity?: "success" | "error" | "warning" | "info") => void;
    };

    const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

    export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [severity, setSeverity] = useState<"success" | "error" | "warning" | "info">("info");

    const showMessage = (msg: string, sev: "success" | "error" | "warning" | "info" = "info") => {
        setMessage(msg);
        setSeverity(sev);
        setOpen(true);
    };

    return (
        <NotificationContext.Provider value={{ showMessage }}>
        {children}
        <Snackbar
            open={open}
            autoHideDuration={4000}
            onClose={() => setOpen(false)}
            anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            sx={{
                
                '& .MuiSnackbarContent-root': {
                borderRadius: 2,
                minWidth: 300,
                maxWidth: 600,
                boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
                fontWeight: 'bold',
                fontSize: '1rem',
                }
            }}
        >
            <Alert
        onClose={() => setOpen(false)}
        severity={severity}
        sx={{
        width: '100%',
        backgroundColor: severity === 'success'
        ? '#4caf50' // Verde éxito
        : severity === 'error'
        ? '#f44336' // Rojo error
        : severity === 'warning'
        ? '#ff9800' // Naranja advertencia
        : severity === 'info'
        ? '#2196f3' // Azul información
        : undefined, // personaliza colores
        color: 'black',
        fontWeight: 'bold',
        boxShadow: 'none',
        '& .MuiAlert-icon': {
            fontSize: '1.5rem',
        }
        }}
    >
        {message}
    </Alert>
        </Snackbar>
        </NotificationContext.Provider>
    );
    };

    export const useNotification = (): NotificationContextType => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error("useNotification debe usarse dentro de NotificationProvider");
    }
    return context;
    };