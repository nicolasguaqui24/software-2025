using KioscoAPI.DTOs;
using KioscoAPI.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Security.Claims;

namespace KioscoAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClientesController : ControllerBase
    {
        private readonly IClienteService _service;

        public ClientesController(IClienteService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<List<ClienteDTO>>> GetClientes()
        {
            var clientes = await _service.ObtenerTodosAsync();
            return Ok(clientes);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ClienteDTO>> GetCliente(int id)
        {
            var cliente = await _service.ObtenerPorIdAsync(id);
            if (cliente == null)
                return NotFound();

            return Ok(cliente);
        }
        [HttpGet("{id}/concuenta")]
       
        public async Task<ActionResult<ClienteConCuentaDTO>> GetClienteConCuenta(int id)
        {
            var dto = await _service.ObtenerClienteConCuentaAsync(id);
            if (dto == null)
                return NotFound();

            return Ok(dto);
        }
        [Authorize(Roles = "ADMIN")]
        [HttpPost]
        public async Task<ActionResult<ClienteDTO>> CrearCliente(ClienteCreateDTO clienteDto)
        {
            var userIdString = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (userIdString == null)
                return Unauthorized("Usuario no autenticado");
            int id_usuario = int.Parse(userIdString);

            var nuevoCliente = await _service.CrearClienteAsync(clienteDto, id_usuario);
            return CreatedAtAction(nameof(GetCliente), new { id = nuevoCliente.id }, nuevoCliente);
        }
    }
}