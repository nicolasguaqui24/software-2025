using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using KioscoAPI.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;


namespace KioscoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class VentasController : ControllerBase
    {
        private readonly IVentaService _service;

        private readonly IVentaRepository _repository;

        public VentasController(IVentaService service, IVentaRepository repository)
        {
            _service = service;
            _repository = repository;
        }

        [HttpPost]
        public async Task<IActionResult> CrearVenta([FromBody] VentaDTO dto)
        {
            Console.WriteLine($"POST CrearVenta recibido a las {DateTime.Now}");
    try 
    { 
        var venta = await _service.CrearVentaDesdeDTOAsync(dto);
        return CreatedAtAction(nameof(ObtenerPorId), new { id = venta.id }, venta);
    }
    catch (Exception ex)
    {
        Console.WriteLine($"Error al crear venta: {ex}"); // log completo
        return BadRequest(new { message = ex.Message });
    }
        }


        [HttpGet]
        public async Task<IActionResult> ObtenerTodas()
        {
            var ventas = await _repository.ObtenerTodasAsync();
            return Ok(ventas);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult > ObtenerPorId(int id)
        {
            var venta = await _repository.ObtenerPorIdAsync(id);
          
            return Ok(venta);
        }

       
        [HttpGet("ultimasVentas")]
        public async Task<IActionResult> ObtenerUltimasVentas()
        {
            var ultimas = await _service.ObtenerUltimasAsync();
            return Ok(ultimas);
        }
        [HttpGet("{id}/detalle")]
        public async Task<ActionResult<VentaDetalladaDTO>> ObtenerVentaDetallada(int id)
        {
            try
            {
                var venta = await _service.ObtenerVentaDetalladaAsync(id);
                return Ok(venta);
            }
            catch (Exception ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }
        [HttpGet("fiadas/cliente/{id_cliente}")]
        public async Task<IActionResult> ObtenerVentasFiadasPendientesPorCliente(int id_cliente)
        {
            var ventas = await _service.ObtenerVentasFiadasPendientesPorClienteAsync(id_cliente);
            return Ok(ventas);
        }
        [HttpGet("resumen-multiple")]
        public async Task<IActionResult> ObtenerResumenMultiple([FromQuery] DateTime desde, [FromQuery] DateTime hasta)
        {
            if (desde > hasta)
                return BadRequest("La fecha 'desde' no puede ser mayor que la fecha 'hasta'.");

            var resumenPorDia = await _service.ObtenerResumenVentasAsync(desde, hasta, "dia");
            var resumenPorCliente = await _service.ObtenerResumenVentasAsync(desde, hasta, "cliente");
            var resumenSinAgrupamiento = await _service.ObtenerResumenVentasAsync(desde, hasta, "ninguno");

            var resultado = new
            {
                PorDia = resumenPorDia,
                PorCliente = resumenPorCliente,
                Detalle = resumenSinAgrupamiento
            };

            return Ok(resultado);
        }

        [HttpGet("ventas-pendientes-precio-actualizado/{id_cliente}")]
        public async Task<ActionResult<List<VentaActualizadaDTO>>> ObtenerVentasPendientesPrecioActualizado(int id_cliente)
        {
            try
            {
                var ventas = await _service.ObtenerVentasPendientesConPrecioActualizadoPorClienteAsync(id_cliente);
                if (ventas == null || !ventas.Any())
                    return NotFound("No se encontraron ventas pendientes para este cliente.");

                return Ok(ventas);
            }
            catch (Exception ex)
            {
                // Aquí podrías loguear el error
                return StatusCode(500, $"Error interno: {ex.Message}");
            }
        }
        [HttpPut("cancelar/{id_venta}")]
        public async Task<IActionResult> CancelarVenta(int id_venta)
        {
            try
            {
                await _service.CancelarVentaAsync(id_venta);
                return Ok(new { message = "Venta cancelada correctamente." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
        [HttpGet("totales/{id}")]
        public async Task<ActionResult<VentaDetalleConTotalesDTO>> GetVentaConTotales(int id)
        {
            var venta = await _service.ObtenerVentaConTotalesAsync(id);
            if (venta == null)
                return NotFound();

            return Ok(venta);
        }
    }


        
}
