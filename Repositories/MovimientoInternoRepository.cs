using KioscoAPI.Models;
using System.Collections.Generic;
using System.Threading.Tasks;
using KioscoAPI.DTOs;
using KioscoAPI.Data;
using KioscoAPI.Services;
using KioscoAPI.Repositories;
using Microsoft.EntityFrameworkCore;
namespace KioscoAPI.Repositories
{
    public class MovimientoInternoRepository : IMovimientoInternoRepository
    {
        private readonly KioscoDbContext _context;

        public MovimientoInternoRepository(KioscoDbContext context)
        {
            _context = context;
        }
        public async Task<MovimientoInterno> RegistrarMovimientoInternoAsync(MovimientoInterno movimiento)
        {
            _context.MovimientosInternos.Add(movimiento);
            await _context.SaveChangesAsync();

            return await _context.MovimientosInternos
                .Include(m => m.Usuario)
                .Include(m => m.Producto)
                    .ThenInclude(p => p.Categoria)
                .Include(m => m.Producto)
                    .ThenInclude(p => p.Proveedore)
                .FirstOrDefaultAsync(m => m.id == movimiento.id);

        }
        public async Task<MovimientoInterno> ObtenerMovimientoConDetalleAsync(int id)
        {
            return await _context.MovimientosInternos
                .Include(m => m.Usuario)
                .Include(m => m.Producto).ThenInclude(p => p.Categoria)
                .Include(m => m.Producto).ThenInclude(p => p.Proveedore)
                .FirstOrDefaultAsync(m => m.id == id);
        }
        public async Task<List<MovimientoInterno>> ObtenerTodosConDetalleAsync()
        {
            return await _context.MovimientosInternos
                .Include(m => m.Usuario)
                .Include(m => m.Producto).ThenInclude(p => p.Categoria)
                .Include(m => m.Producto).ThenInclude(p => p.Proveedore)
                .ToListAsync();
        }   


    }
}
