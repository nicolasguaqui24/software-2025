using Microsoft.AspNetCore.Mvc;
using KioscoAPI.DTOs;
using KioscoAPI.Services;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
namespace KioscoAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MovimientoInternoController : Controller
{
    private readonly IMovimientoInternoService _service;
    

    public MovimientoInternoController(IMovimientoInternoService service)
    {
        _service = service;
    }
    [HttpGet]
    public async Task<IActionResult> ObtenerMovimientos()
    {
        var movimientosDto = await _service.ObtenerTodosMovimientosDTOAsync();
        return Ok(movimientosDto);
    }

    [HttpPost]
    public async Task<IActionResult> CrearMovimientoInterno([FromBody] MovimientoInternoDTO dto)
    {
        try
        {
            var movimiento = await _service.CrearMovimientoInternoAsync(dto);
            return CreatedAtAction(nameof(CrearMovimientoInterno), new { id = movimiento.id }, movimiento);
        }
        catch (Exception ex)
        {
            // Puedes hacer una validación más específica si querés
            if (ex.Message.Contains("Stock insuficiente"))
            {
                return BadRequest(new { mensaje = "No hay suficiente stock disponible para realizar este movimiento." });
            }
            if (ex.Message.Contains("Producto no encontrado"))
            {
                return NotFound(new { mensaje = "Producto no encontrado. Verifica el código de barras." });
            }

            // Otros errores generales
            return StatusCode(500, new { mensaje = "Error interno del servidor: " + ex.Message });
        }
    }
    }
