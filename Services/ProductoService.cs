using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;


namespace KioscoAPI.Services
{
    public class ProductoService : IProductoService
    {
        private readonly IProductoRepository _productoRepository;

        public ProductoService(IProductoRepository productoRepository)
        {
            _productoRepository = productoRepository;
        }

        public async Task<IEnumerable<ProductoDTO>> GetAllAsync()
        {
            var productos = await _productoRepository.GetAllAsync();
            return productos.Select(p => new ProductoDTO
            {
                Id = p.id,
                Nombre = p.nombre,
                Descripcion = p.descripcion,
                precio_costo = p.precio_costo,
                margen_porcentaje = p.margen_porcentaje,
                Stock = p.stock,
                StockMinimo = p.stock_minimo,
                CodigoBarra = p.codigo_barra,
                Estado = p.estado,
                id_categoria = p.id_categoria,
                id_proveedor = p.id_proveedor
            });
        }

        public async Task<ProductoDTO> GetByIdAsync(int id)
        {
            var p = await _productoRepository.GetByIdAsync(id);
            if (p == null) return null;

            return new ProductoDTO
            {
                Id = p.id,
                Nombre = p.nombre,
                Descripcion = p.descripcion,
                precio_costo = p.precio_costo,
                margen_porcentaje = p.margen_porcentaje,
                Stock = p.stock,
                StockMinimo = p.stock_minimo,
                CodigoBarra = p.codigo_barra,
                Estado = p.estado,
                id_categoria = p.id_categoria,
                id_proveedor = p.id_proveedor
            };
        }

        public async Task<ProductoDTO> GetByCodigoBarraAsync(long codigoBarra)
        {
            var p = await _productoRepository.GetByCodigoBarraAsync(codigoBarra);
            if (p == null) return null;

            return new ProductoDTO
            {
                Id = p.id,
                Nombre = p.nombre,
                Descripcion = p.descripcion,
                precio_costo = p.precio_costo,
                margen_porcentaje = p.margen_porcentaje,
                Stock = p.stock,
                StockMinimo = p.stock_minimo,
                CodigoBarra = p.codigo_barra,
                Estado = p.estado,
                id_categoria = p.id_categoria,
                id_proveedor = p.id_proveedor
            };
        }

        public async Task<ProductoDTO> CreateAsync(ProductoCreateDTO dto)
        {
           
            var productoExistente = await _productoRepository.GetByCodigoBarraAsync(dto.CodigoBarra);
            if (productoExistente != null)
            {
                throw new ArgumentException("El código de barra ya está registrado en otro producto.");

            }
            var producto = new Producto
            {
                nombre = dto.Nombre,
                descripcion = dto.Descripcion,
                precio_costo = dto.precio_costo,
                margen_porcentaje = dto.margen_porcentaje,
                stock = dto.Stock,
                stock_minimo = dto.stock_minimo,
                codigo_barra = dto.CodigoBarra,
                estado = true,
                id_categoria = dto.id_categoria,
                id_proveedor = dto.id_proveedor
            };

            await _productoRepository.AddAsync(producto);

            return new ProductoDTO
            {
                Id = producto.id,
                Nombre = producto.nombre,
                Descripcion = producto.descripcion,
                precio_costo = producto.precio_costo,
                margen_porcentaje = producto.margen_porcentaje,
                Stock = producto.stock,
                StockMinimo = producto.stock_minimo,
                CodigoBarra = producto.codigo_barra,
                Estado = producto.estado,
                id_categoria = dto.id_categoria, // Lo podés llenar si hacés un include
                id_proveedor = dto.id_proveedor
            };


        }
        public async Task<List<ProductoDTO>> ObtenerUltimosPAsync()
        {
            var productos = await _productoRepository.ObtenerUltimosPAsync();

            return productos.Select(p => new ProductoDTO
            {
                Id = p.id,
                Nombre = p.nombre,
                Descripcion = p.descripcion,
                precio_costo = p.precio_costo,
                margen_porcentaje = p.margen_porcentaje,
                Stock = p.stock,
                StockMinimo = p.stock_minimo,
                CodigoBarra = p.codigo_barra,
                Estado = p.estado,
                id_categoria = p.id_categoria,
                id_proveedor = p.id_proveedor
            }).ToList();
        }

        public async Task<ProductoDTO> UpdateAsync(ProductoUpdateDTO dto)
        {
            var existente = await _productoRepository.GetByIdAsync(dto.Id);
            if (existente == null) return null;

            existente.nombre = dto.Nombre;
            existente.descripcion = dto.Descripcion;
            existente.precio_costo = dto.precio_costo;
            existente.margen_porcentaje = dto.margen_porcentaje;
            existente.stock = dto.Stock;
            existente.stock_minimo = dto.StockMinimo;
            existente.codigo_barra = dto.CodigoBarra;
            existente.estado = dto.Estado;
            existente.id_categoria = dto.id_categoria;
            existente.id_proveedor = dto.id_proveedor;

            await _productoRepository.UpdateAsync(existente);

            return new ProductoDTO
            {
                Id = existente.id,
                Nombre = existente.nombre,
                Descripcion = existente.descripcion,
                precio_costo = existente.precio_costo,
                margen_porcentaje = existente.margen_porcentaje,
                Stock = existente.stock,
                StockMinimo = existente.stock_minimo,
                CodigoBarra = existente.codigo_barra,
                Estado = existente.estado,
                id_categoria = existente.id_categoria,
                id_proveedor = existente.id_proveedor
            };

        }
        public async Task<List<ProductoDTO>> ObtenerBajoStockAsync()
        {
            var productos = await _productoRepository.ObtenerBajoStockAsync();
            return productos.Select(p => new ProductoDTO
            {
                Id = p.id,
                Nombre = p.nombre,
                Descripcion = p.descripcion,
                precio_costo = p.precio_costo,
                margen_porcentaje = p.margen_porcentaje,
                Stock = p.stock,
                StockMinimo = p.stock_minimo,
                CodigoBarra = p.codigo_barra,
                Estado = p.estado,
                id_categoria = p.id_categoria,
                id_proveedor = p.id_proveedor
            }).ToList();

        }
    }
}