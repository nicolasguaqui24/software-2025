using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Services;
namespace KioscoAPI.Services
{
    public interface ITicketService

    {   
   
        Task<TicketDTO> ObtenerTicketDTOPorVentaIdAsync(int id_venta);
    
    }
}
