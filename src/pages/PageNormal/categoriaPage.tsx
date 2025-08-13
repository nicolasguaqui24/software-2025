import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Table,
  TableHead,
  TableBody,
  TableCell,
  TableRow,
  TableContainer,
  Snackbar,
  Alert,
  Switch,
  FormControlLabel,
} from "@mui/material";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { API_BASE } from "../../api/AuthService";
interface CategoriaDTO {
  nombre: string;
  descripcion: string;
  estado: boolean;
}

interface CategoriaResponse {
  id: number;
  nombre: string;
  descripcion: string;
  estado: boolean;
  fechaCreacion?: string;
  // otros campos que devuelve la API si aplica
}

const Categoria = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nuevoCategoria, setNuevaCategoria] = useState<CategoriaDTO>({
    nombre: "",
    descripcion: "",
    estado: true,
  });
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<"success" | "error">("success");
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [loading, setLoading] = useState(false);
//PUT CATEGORIAS
  const [editandoId, setEditandoId] = useState<number | null>(null);
const [categoriaEditada, setCategoriaEditada] = useState<CategoriaDTO>({
  nombre: "",
  descripcion: "",
  estado: true,
});
//
// 2. Función para comenzar a editar
const handleEditarClick = (categoria: CategoriaResponse) => {
  setEditandoId(categoria.id);
  setCategoriaEditada({
    nombre: categoria.nombre,
    descripcion: categoria.descripcion,
    estado: categoria.estado,
  });
}; 
const handleCancelarEdicion = () => {
  setEditandoId(null);
  setCategoriaEditada({ nombre: "", descripcion: "", estado: true });
};
const handleGuardarEdicion = async () => {
  if (!categoriaEditada.nombre.trim()) {
    setTipoMensaje("error");
    setMensaje("El nombre es obligatorio");
    setOpenSnackbar(true);
    return;
  }
  setLoading(true);
  try {
    await axios.put(
      `${API_BASE}/Categoria/${editandoId}`,
      {
        
        nombre: categoriaEditada.nombre.trim(),
        descripcion: categoriaEditada.descripcion.trim(),
        estado: categoriaEditada.estado,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setTipoMensaje("success");
    setMensaje("Categoría actualizada con éxito");
    setOpenSnackbar(true);
    setEditandoId(null);
    setCategoriaEditada({ nombre: "", descripcion: "", estado: true });
    await obtenerCategorias();
  } catch (err) {
    console.error("Error al actualizar categoría", err);
    setTipoMensaje("error");
    setMensaje("No se pudo actualizar la categoría");
    setOpenSnackbar(true);
  } finally {
    setLoading(false);
  }
};

  // 1. Obtener categorías (y opcionalmente filtrar activas)
  const obtenerCategorias = async () => {
    try {
      const res = await axios.get<CategoriaResponse[]>(
        `${API_BASE}/Categoria`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      // Filtrar solo activas si eso es lo que querés mostrar:
      const activas = res.data.filter((c) => c.estado);
      setCategorias(activas);
    } catch (err) {
      console.error("Error al obtener categorías", err);
      setTipoMensaje("error");
      setMensaje("No se pudieron cargar las categorías"); 
      setOpenSnackbar(true);
    }
  };

  useEffect(() => {
    obtenerCategorias();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Manejo de creación
  const handleCrearCategoria = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoCategoria.nombre.trim()) {
      setTipoMensaje("error");
      setMensaje("El nombre es obligatorio");
      setOpenSnackbar(true);
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        `${API_BASE}/Categoria`,
        {
          nombre: nuevoCategoria.nombre.trim(),
          descripcion: nuevoCategoria.descripcion.trim(),
          estado: nuevoCategoria.estado,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setTipoMensaje("success");
      setMensaje("Categoría creada con éxito");
      setOpenSnackbar(true);
      // limpiar formulario
      setNuevaCategoria({ nombre: "", descripcion: "", estado: true });
      setMostrarFormulario(false);
      // refrescar listado
      await obtenerCategorias();
    } catch (err) {
      console.error("Error al crear categoría", err);
      setTipoMensaje("error");
      setMensaje("No se pudo crear la categoría");
      setOpenSnackbar(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Gestión de Categorías
      </Typography>

      <Box mb={2}>
        <Button
          variant="contained"
          onClick={() => setMostrarFormulario((prev) => !prev)}
        >
          {mostrarFormulario ? "Ocultar formulario" : "Nueva categoría"}
        </Button>
      </Box>

      {mostrarFormulario && (
        <Paper sx={{ p: 2, mb: 3 }}>
          <form onSubmit={handleCrearCategoria}>
            <Box display="grid" gap={2} gridTemplateColumns="repeat(auto-fit,minmax(240px,1fr))">
              <TextField
                label="Nombre"
                value={nuevoCategoria.nombre}
                onChange={(e) =>
                  setNuevaCategoria((c) => ({ ...c, nombre: e.target.value }))
                }
                required
              />
              <TextField
                label="Descripción"
                value={nuevoCategoria.descripcion}
                onChange={(e) =>
                  setNuevaCategoria((c) => ({ ...c, descripcion: e.target.value }))
                }
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={nuevoCategoria.estado}
                    onChange={(e) =>
                      setNuevaCategoria((c) => ({ ...c, estado: e.target.checked }))
                    }
                  />
                }
                label="Activa"
              />
            </Box>
            <Box mt={2}>
              <Button type="submit" variant="contained" disabled={loading}>
                {loading ? "Creando..." : "Crear categoría"}
              </Button>
            </Box>
          </form>
        </Paper>
      )}

      <Typography variant="h6" gutterBottom>
        Categorías activas
      </Typography>
      <TableContainer component={Paper}>
        <Table size="small" aria-label="tabla de categorías">
          <TableHead>
          <TableRow style={{ backgroundColor: 'lightblue', border: '1px solid black' }}>
              <TableCell>Nombre</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell>Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
  {categorias.length === 0 ? (
    <TableRow>
      <TableCell colSpan={4} align="center">
        No hay categorías activas
      </TableCell>
    </TableRow>
  ) : (
    categorias.map((c) => (
      <TableRow key={c.id}>
        <TableCell>
          {editandoId === c.id ? (
            <TextField
              value={categoriaEditada.nombre}
              onChange={(e) =>
                setCategoriaEditada((prev) => ({
                  ...prev,
                  nombre: e.target.value,
                }))
              }
              size="small"
              autoFocus
            />
          ) : (
            c.nombre
          )}
        </TableCell>
        <TableCell>
          {editandoId === c.id ? (
            <TextField
              value={categoriaEditada.descripcion}
              onChange={(e) =>
                setCategoriaEditada((prev) => ({
                  ...prev,
                  descripcion: e.target.value,
                }))
              }
              size="small"
            />
          ) : (
            c.descripcion
          )}
        </TableCell>
        <TableCell>
          {editandoId === c.id ? (
            <FormControlLabel
              control={
                <Switch
                  checked={categoriaEditada.estado}
                  onChange={(e) =>
                    setCategoriaEditada((prev) => ({
                      ...prev,
                      estado: e.target.checked,
                    }))
                  }
                />
              }
              label={categoriaEditada.estado ? "Activa" : "Inactiva"}
            />
          ) : c.estado ? (
            "Activa"
          ) : (
            "Inactiva"
          )}
        </TableCell>
        <TableCell>
          {editandoId === c.id ? (
            <>
              <Button
                variant="contained"
                color="primary"
                size="small"
                onClick={handleGuardarEdicion}
                disabled={loading}
                sx={{ mr: 1 }}
              >
                Guardar
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                onClick={handleCancelarEdicion}
                disabled={loading}
              >
                Cancelar
              </Button>
            </>
          ) : (
            <Button
              variant="outlined"
              size="small"
              onClick={() => handleEditarClick(c)}
            >
              Editar
            </Button>
          )}
        </TableCell>
      </TableRow>
    ))
  )}
</TableBody>
        </Table>
      </TableContainer>

      <Snackbar
        open={openSnackbar}
        autoHideDuration={4000}
        onClose={() => setOpenSnackbar(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={() => setOpenSnackbar(false)}
          severity={tipoMensaje}
          variant="filled"
        >
          {mensaje}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Categoria;