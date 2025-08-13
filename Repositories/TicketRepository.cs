using KioscoAPI.Data;
using KioscoAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace KioscoAPI.Repositories
{
    public class TicketRepository : ITicketRepository
    {
        private readonly KioscoDbContext _context;

        public TicketRepository(KioscoDbContext context)
        {
            _context = context;
        }

        public async Task<Ticket> CrearTicketAsync(Ticket ticket)
        {
            _context.Tickets.Add(ticket);
            await _context.SaveChangesAsync();
            return ticket;
        }
        public async Task<Ticket?> ObtenerPorVentaIdAsync(int id_venta)
        {
            return await _context.Tickets
               .Include(t => t.Venta)
            .ThenInclude(v => v.Cliente)
        .Include(t => t.Venta)
            .ThenInclude(v => v.Usuario)
        .Include(t => t.Venta)
            .ThenInclude(v => v.DetalleVenta)
                .ThenInclude(d => d.Producto)
        .FirstOrDefaultAsync(t => t.id_venta == id_venta);
        }
    }
}
