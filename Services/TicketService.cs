using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace KioscoAPI.Services
{
    public class TicketService : ITicketService
    {
        private readonly ITicketRepository _ticketRepository;

        public TicketService(ITicketRepository ticketRepository)
        {
            _ticketRepository = ticketRepository;
        }

        

        public async Task<TicketDTO>ObtenerTicketDTOPorVentaIdAsync(int id_venta)
        {
            var ticket = await _ticketRepository.ObtenerPorVentaIdAsync(id_venta);

            if (ticket == null)
                throw new Exception("Ticket no encontrado.");

            // Asegurarse que la venta y sus relaciones estén cargadas
            var venta = ticket.Venta;
            if (venta == null)
                throw new Exception("Venta asociada al ticket no encontrada.");

            var dto = new TicketDTO
            {
                id = ticket.id,
                nombreComercio = ticket.nombreComercio,
                
                Fecha = ticket.fecha,
                Total = ticket.total,
                MetodoPago = ticket.metodoPago,
                id_venta = ticket.id_venta,
                tipo_venta = venta.tipo_venta,
                EstadoVenta = venta.estado,
                id_cliente = venta.id_cliente ?? 0,
                id_cuenta = venta.id_cuenta ?? 0,
                Monto = ticket.total,
                NombreCliente = venta.Cliente?.nombre ?? "Cliente desconocido",
                NombreUsuario = venta.Usuario?.nombre ?? "Usuario desconocido",
                Observaciones = venta.Cliente?.observaciones ?? "N/A",
                Productos = venta.DetalleVenta?.Select(d => new TicketDTO.TicketProductoDTO
                {
                    nombreProducto = d.Producto?.nombre ?? "N/A",
                    cantidad = d.cantidad,
                    precioUnitario = d.precio_unitario,
                    Subtotal = d.subtotal
                }).ToList() ?? new System.Collections.Generic.List<TicketDTO.TicketProductoDTO>()
            };

            return dto;
        }
    }
}