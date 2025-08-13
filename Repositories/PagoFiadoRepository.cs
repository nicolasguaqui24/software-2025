using KioscoAPI.Data;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using Microsoft.EntityFrameworkCore;
using KioscoAPI.DTOs;
using KioscoAPI.Services;
namespace KioscoAPI.Repositories
{
    public class PagoFiadoRepository : IPagoFiadoRepository
    {
        private readonly KioscoDbContext _context;

        public PagoFiadoRepository(KioscoDbContext context)
        {
            _context = context;
        }

        public async Task<PagoFiado> CrearPagoAsync(PagoFiado pago)
        {
            _context.PagosFiado.Add(pago);
            await _context.SaveChangesAsync();
            return pago;
        }

        public async Task<IEnumerable<PagoFiado>> ObtenerPorClienteAsync(int id_cliente)
        {
            return await _context.PagosFiado
                .Where(p => p.id_cliente == id_cliente)
                .Include(p => p.Venta)
                .Include(p => p.Usuario)
                .ToListAsync();
        }
        
    }
}
