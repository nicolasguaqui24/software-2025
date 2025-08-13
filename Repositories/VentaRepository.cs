using KioscoAPI.Data;
using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using Microsoft.EntityFrameworkCore;

namespace KioscoAPI.Repositories
{
    public class VentaRepository : IVentaRepository
    {
        private readonly KioscoDbContext _context;

        public VentaRepository(KioscoDbContext context)
        {
            _context = context;
        }   

        public async Task<Venta> CrearVentaAsync(Venta venta)
        {
            _context.Ventas.Add(venta);
            await _context.SaveChangesAsync();
            return venta;
        }

        public async Task<List<Venta>> ObtenerTodasAsync()
        {
        
        
        
                return await _context.Ventas.ToListAsync();
        /*return await _context.Ventas
                .Include(v => v.Cliente)
                .Include(v => v.Usuario)
                .Include(v => v.DetalleVenta)
                    .ThenInclude(d => d.Producto)
                .ToListAsync();
        
            */}

        public async Task<Venta?> ObtenerPorIdAsync(int id)
        {
            return await _context.Ventas
                .Include(v => v.Cliente)
                .Include(v => v.Usuario)
                .Include(v => v.DetalleVenta)
                    .ThenInclude(d => d.Producto)
                    .Include(v => v.Ticket)
                .FirstOrDefaultAsync(v => v.id == id);
        }

        public async Task<bool> CancelarVentaAsync(int id)
        {
            var venta = await _context.Ventas.FindAsync(id);
            if (venta == null) return false;

            venta.estado = "Cancelada";
            await _context.SaveChangesAsync();
            return true;
        }
        public async Task<List<VentaDetalladaDTO>> ObtenerUltimasAsync()
        {
            return await _context.Ventas
                .Include(v => v.Cliente)
                .Include(v => v.Usuario)
                
                .OrderByDescending(v => v.fecha)
                .Take(3)
                .Select(v => new VentaDetalladaDTO
                {
                    Id = v.id,
                    Fecha = v.fecha,
                    Total = v.total,
                    TipoVenta = v.tipo_venta,
                    Estado = v.estado,
                    ClienteNombre = v.Cliente.nombre,
                    Observaciones = v.observaciones,
                    ClienteObservaciones = v.Cliente.observaciones,
                    UsuarioNombre = v.Usuario.nombre,
                    
                    
                })
                .ToListAsync();
        }
        public async Task<decimal> ObtenerDeudaPorClienteAsync(int id_cliente)
        {
            var ventasFiadas = await _context.Ventas
                .Where(v => v.id_cliente == id_cliente && v.tipo_venta == "Fiado")
                .ToListAsync();

            var totalPagado = await _context.PagosFiado
                .Where(p => p.id_cliente == id_cliente)
                .SumAsync(p => p.monto);

            var totalVentas = ventasFiadas.Sum(v => v.total);

            return totalVentas - totalPagado;
        }
        public async Task<List<VentaFiadaDTO>> ObtenerVentasFiadasPendientesPorClienteAsync(int id_cliente)//PagoFiado
        {
            return await _context.Ventas
                .Include(v => v.Usuario)
                .Where(v => v.id_cliente == id_cliente && v.tipo_venta == "Fiado" && v.estado == "Pendiente")
                .Select(v => new VentaFiadaDTO
                {
                    id = v.id,
                    fecha = v.fecha,
                    total = v.total,
                    estado = v.estado,
                    id_usuario = v.id_usuario,
                    UsuarioNombre = v.Usuario.nombre
                })
                .ToListAsync();
        }
        public async Task ActualizarAsync(Venta venta)
        {
            _context.Ventas.Update(venta);
            await _context.SaveChangesAsync();
        }

        public async Task<List<ResumenVentaDTO>> ObtenerResumenVentasAsync(DateTime desde, DateTime hasta, string agrupado)
        {
            var query = _context.Ventas
                .Where(v => v.fecha >= desde && v.fecha <= hasta);

            if (agrupado == "dia")
            {
                return await query
                    .GroupBy(v => v.fecha.Date)
                    .Select(g => new ResumenVentaDTO
                    {
                        fecha = g.Key,
                        cantidadVentas = g.Count(),
                        totalVentas = g.Sum(x => x.total),
                        
                    })
                    .ToListAsync();
            }
            else if (agrupado == "cliente")
            {
                return await query
                    .GroupBy(v => v.id_cliente)
                    .Select(g => new ResumenVentaDTO
                    {
                        id_cliente = g.Key,
                        nombreCliente = g.FirstOrDefault().Cliente != null ? g.FirstOrDefault().Cliente.nombre : "Sin Cliente",
                        observacionesCliente = g.FirstOrDefault().Cliente != null ? g.FirstOrDefault().Cliente.observaciones : "Sin Observaciones",
                        cantidadVentas = g.Count(),
                        totalVentas = g.Sum(x => x.total),
                        
                    })
                    .ToListAsync();
            }
            else // sin agrupamiento o agrupamiento desconocido, devuelve todo
            {
                var lista = await query.ToListAsync();
                return lista.Select(v => new ResumenVentaDTO
                {
                    fecha = v.fecha,
                    id_cliente = v.id_cliente,
                    cantidadVentas = 1,
                    totalVentas = v.total,
                    
                }).ToList();
            }
        }
        public async Task<List<Venta>> ObtenerVentasPendientesConDetallesAsync(int id_cliente)
        {
            return await _context.Ventas
                .Include(v => v.DetalleVenta)
                    .ThenInclude(d => d.Producto)
                .Where(v => v.id_cliente == id_cliente && v.estado == "Pendiente")
                .ToListAsync();
        }

        //Ultimo metodo cancelar venta
        public async Task<Venta> ObtenerPorIdConDetalleAsync(int id_venta)
        {
            return await _context.Ventas
                .Include(v => v.DetalleVenta)
                .FirstOrDefaultAsync(v => v.id == id_venta);
        }

        public async Task ActualizarVentaAsync(Venta venta)
        {
            _context.Ventas.Update(venta);
            await Task.CompletedTask;
        }

        public async Task GuardarCambiosAsync()
        {
            await _context.SaveChangesAsync();
        }

        //Recalcular precio producto
        public async Task<Venta> ObtenerVentaConDetallesAsync(int id_venta)

        {
            return await _context.Ventas
                .Include(v => v.DetalleVenta)
                    .ThenInclude(d => d.Producto)
                .FirstOrDefaultAsync(v => v.id == id_venta);
        }
    }
}
