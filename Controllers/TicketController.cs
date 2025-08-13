using KioscoAPI.DTOs;
using KioscoAPI.Services;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace KioscoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TicketController : ControllerBase
    {
        private readonly ITicketService _ticketService;

        public TicketController(ITicketService ticketService)
        {
            _ticketService = ticketService;
        }

        // GET api/ticket/venta/{idVenta}
        [HttpGet("venta/{idVenta}")]
        public async Task<ActionResult<TicketDTO>> ObtenerTicketPorVenta(int idVenta)
        {
            try
            {
                var ticketDto = await _ticketService.ObtenerTicketDTOPorVentaIdAsync(idVenta);
                return Ok(ticketDto);
            }
            catch (Exception ex)
            {
                // Aquí podés manejar mejor el error según el tipo (e.g. NotFound)
                return NotFound(new { mensaje = ex.Message });
            }
        }
    }
}