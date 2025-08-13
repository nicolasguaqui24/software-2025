using KioscoAPI.Models;
using KioscoAPI.Services;
namespace KioscoAPI.Repositories
{
    public interface ITicketRepository
    {
        Task<Ticket> CrearTicketAsync(Ticket ticket);
        Task<Ticket?> ObtenerPorVentaIdAsync(int id_venta);
    }
}
