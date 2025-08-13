using KioscoAPI.Controllers;
using KioscoAPI.DTOs;
using KioscoAPI.Services;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
namespace KioscoAPI.Services
{
    public class MovimientoInternoService : IMovimientoInternoService
    {
        private readonly IMovimientoInternoRepository _repository;
        private readonly IProductoRepository _productoRepository;

        public MovimientoInternoService(IMovimientoInternoRepository repository, IProductoRepository productoRepository)
        {
            _repository = repository;   
            _productoRepository = productoRepository;
        }
            
        public async Task<MovimientoInterno> CrearMovimientoInternoAsync(MovimientoInternoDTO dto)
        {
            // Lógica de negocio: si el motivo es Consumo o Rotura => descontar stock
            if (dto.motivo == "Consumo" || dto.motivo == "Rotura")
            {
                var producto = await _productoRepository.ObtenerPorIdAsync(dto.id_producto);
                if (producto == null)
                    throw new Exception("Producto no encontrado.");

                if (producto.stock < dto.cantidad)
                    throw new Exception("Stock insuficiente.");

                producto.stock -= dto.cantidad;
                await _productoRepository.ActualizarAsync(producto); // lógica delegada al repositorio
            }

            var movimiento = new MovimientoInterno
            {
                fecha = DateTime.Now,
                motivo = dto.motivo,
                
                id_usuario = dto.id_usuario,
                cantidad = dto.cantidad,
                id_producto = dto.id_producto,
            };

            return await _repository.RegistrarMovimientoInternoAsync(movimiento);
        }
        public async Task<MovimientoInternoResponseDTO> ObtenerMovimientoDTOAsync(int id)
        {
            var movimiento = await _repository.ObtenerMovimientoConDetalleAsync(id);

            if (movimiento == null) return null;

            return new MovimientoInternoResponseDTO
            {
                id = movimiento.id,
                nombreUsuario = movimiento.Usuario?.nombre,
                nombreProducto = movimiento.Producto?.nombre,
                categoria = movimiento.Producto?.Categoria?.nombre,
                proveedor = movimiento.Producto?.Proveedore?.nombre,
                cantidad = movimiento.cantidad,
                fecha = movimiento.fecha
            };

        }
        public async Task<List<MovimientoInternoResponseDTO>> ObtenerTodosMovimientosDTOAsync()
        {
            var movimientos = await _repository.ObtenerTodosConDetalleAsync();

            return movimientos.Select(m => new MovimientoInternoResponseDTO
            {
                id = m.id,
                nombreUsuario = m.Usuario?.nombre,
                nombreProducto = m.Producto?.nombre,
                categoria = m.Producto?.Categoria?.nombre,
                proveedor = m.Producto?.Proveedore?.nombre,
                cantidad = m.cantidad,
                fecha = m.fecha
            }).ToList();
        }


    }
}
