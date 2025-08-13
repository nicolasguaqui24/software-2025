using KioscoAPI.Data;
using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using KioscoAPI.Services;
using Microsoft.AspNetCore.Mvc;

namespace KioscoAPI.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class PagoFiadoController : ControllerBase
    {
        private readonly IPagoFiadoService _service;

        public PagoFiadoController(IPagoFiadoService service)
        {
            _service = service;
        }

        [HttpPost("ventas-lote")]
        public async Task<IActionResult> CrearPagoLote([FromBody] LotePagoVentaDTO dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            try
            {
                var pagos = await _service.RegistrarPagoLoteAsync(dto);
                return Ok(pagos);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }

        }
        [HttpGet("pagos/cliente/{id_cliente}")]
        public async Task<IActionResult> ListarPagosPorCliente(int id_cliente)
        {
            var pagos = await _service.ListarPagosPorClienteAsync(id_cliente);
            return Ok(pagos);
        }

    }
}
