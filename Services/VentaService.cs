using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using Microsoft.EntityFrameworkCore;
using NuGet.Protocol.Core.Types;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;




namespace KioscoAPI.Services;

public class VentaService : IVentaService
{
    private readonly IVentaRepository _ventaRepository;
    private readonly ITicketRepository _ticketRepository;
    private readonly ICuentaRepository _cuentaRepository;
    private readonly IProductoRepository _productoRepository;
    private readonly IClienteRepository _clienteRepository;
    public VentaService(IVentaRepository ventaRepository, ITicketRepository ticketRepository, ICuentaRepository cuentaRepository, IProductoRepository productoRepository, IClienteRepository clienteRepository)
    {
        _ventaRepository = ventaRepository;
        _ticketRepository = ticketRepository;
        _cuentaRepository = cuentaRepository;
        _productoRepository = productoRepository;
        _clienteRepository = clienteRepository;

    }

    public async Task<Venta> CrearVentaDesdeDTOAsync(VentaDTO dto)
    {
        if (dto.Detalles == null || !dto.Detalles.Any())
            throw new ArgumentException("La venta debe contener al menos un detalle.");

        var detalles = dto.Detalles.Select(d => new DetalleVenta
        {
            id_producto = d.IdProducto,
            cantidad = d.Cantidad,
            precio_unitario = d.PrecioUnitario,
            subtotal = d.Cantidad * d.PrecioUnitario
        }).ToList();
        // Buscar la cuenta activa para este cliente
       
        var venta = new Venta
        {
            fecha = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("Argentina Standard Time")),
            tipo_venta = dto.TipoVenta,
            total = detalles.Sum(d => d.subtotal),
            fecha_pago_pactado = dto.FechaPagoPactado,
            observaciones = dto.Observaciones,
            id_usuario = dto.id_usuario,
            estado = dto.TipoVenta == "Fiado" ? "Pendiente" : "Pagada",
            DetalleVenta = detalles,
        };
        if (dto.TipoVenta != "Contado")
        {
            venta.id_cliente = dto.id_cliente;
            if (dto.id_cliente == null)
                throw new Exception("Debe especificar un cliente para este tipo de venta.");
            var cuenta = await _cuentaRepository.ObtenerPorClienteIdAsync(dto.id_cliente.Value);
            if (cuenta == null)
                throw new Exception("No se encontró una cuenta activa para el cliente.");

            venta.id_cuenta = cuenta.id;
        }
        // A - Si es Fiado, sumar deuda al cliente y saldo_pendiente a la venta
        if (dto.TipoVenta == "Fiado")
        {
            var cliente = await _clienteRepository.ObtenerPorIdAsync(dto.id_cliente.Value);
            if (cliente == null)
                throw new Exception("Cliente no encontrado.");
            var cuenta = await _cuentaRepository.ObtenerCuentaActivaPorClienteIdAsync(cliente.id);
            if (cuenta == null)
                throw new Exception("Cuenta activa no encontrada para el cliente.");

            cliente.deuda += venta.total;
            cuenta.Saldo += venta.total;

            await _clienteRepository.ActualizarAsync(cliente);
            await _cuentaRepository.ActualizarCuentaAsync(cuenta); // Asegurate que exista este método para actualizar

        }

        // B - Descontar stock por cada producto
        if (dto.TipoVenta == "Fiado" || dto.TipoVenta == "Contado")
        {
            foreach (var detalle in detalles)
            {
                var producto = await _productoRepository.ObtenerPorIdAsync(detalle.id_producto);
                if (producto == null)
                    throw new Exception($"Producto con ID {detalle.id_producto} no encontrado.");

                if (producto.stock < detalle.cantidad)
                    throw new Exception($"Stock insuficiente para el producto {producto.nombre}.");

                producto.stock -= detalle.cantidad;

                await _productoRepository.ActualizarAsync(producto);
            }
        }

        var ventaCreada = await _ventaRepository.CrearVentaAsync(venta);

        if (venta.tipo_venta == "Fiado" || venta.tipo_venta == "Contado")
        {
            var subtotal = ventaCreada.DetalleVenta.Sum(d => d.subtotal);
            var metodoPago = dto.TipoVenta == "Contado" ? "Efectivo" : "Fiado";
            var ticket = new Ticket
            {
                id_venta = ventaCreada.id,
                total = venta.total,
                fecha = venta.fecha,
                nombreComercio = "Multirrubro NICO",
                subtotal = subtotal,
                metodoPago = metodoPago,


            };

            await _ticketRepository.CrearTicketAsync(ticket);
        }


        return ventaCreada;

    }
    public async Task<List<VentaDetalladaDTO>> ObtenerUltimasAsync()
    {
        return await _ventaRepository.ObtenerUltimasAsync();
    }
    public async Task<VentaDetalladaDTO> ObtenerVentaDetalladaAsync(int id_venta)
    {
        var venta = await _ventaRepository.ObtenerPorIdAsync(id_venta);
        if (venta == null)
            throw new Exception("Venta no encontrada");

        return new VentaDetalladaDTO
        {
            Id = venta.id,
            Fecha = venta.fecha,
            Total = venta.total,
            TipoVenta = venta.tipo_venta,
            Estado = venta.estado,
            Observaciones = venta.observaciones,
            UsuarioNombre = venta.Usuario.nombre,
            Detalles = venta.DetalleVenta.Select(d => new DetalleVentaDTO
            {
                IdProducto = d.id_producto,
                Cantidad = d.cantidad,
                PrecioUnitario = d.precio_unitario
            }).ToList(),
            Ticket = new TicketDTO { 
                id = venta.Ticket.id,
                nombreComercio = venta.Ticket.nombreComercio,
                Total = venta.Ticket.total,
                NombreCliente = venta.Cliente.nombre,
                NombreUsuario = venta.Usuario.nombre,
                Observaciones = venta.Cliente.observaciones,


            }


        };
    }
    public async Task<List<VentaFiadaDTO>> ObtenerVentasFiadasPendientesPorClienteAsync(int id_cliente)//PagoFiado
    {
        return await _ventaRepository.ObtenerVentasFiadasPendientesPorClienteAsync(id_cliente);
    }
    public async Task<List<ResumenVentaDTO>> ObtenerResumenVentasAsync(DateTime desde, DateTime hasta, string agrupado)
    {
        return await _ventaRepository.ObtenerResumenVentasAsync(desde, hasta, agrupado);
    }

    public async Task<List<VentaActualizadaDTO>> ObtenerVentasPendientesConPrecioActualizadoPorClienteAsync(int id_cliente)
    {
        var ventas = await _ventaRepository.ObtenerVentasPendientesConDetallesAsync(id_cliente);

        var resultado = ventas.Select(venta =>
        {
            var detallesActualizados = venta.DetalleVenta.Select(d =>
            {
                var producto = d.Producto;
                var precioUnitarioActual = producto.precio_costo * (1 + producto.margen_porcentaje / 100);
                var subtotalActual = precioUnitarioActual * d.cantidad;

                return new DetalleActualizadoDTO
                {
                    IdProducto = d.id_producto,
                    Cantidad = d.cantidad,
                    PrecioUnitario = precioUnitarioActual,
                    Subtotal = subtotalActual
                };
            }).ToList();

            var totalActualizado = detallesActualizados.Sum(d => d.Subtotal);

            return new VentaActualizadaDTO
            {
                id = venta.id,
                fecha = venta.fecha,
                total = venta.total,
                totalActualizado = totalActualizado,
                estado = venta.estado,
                detalles = detallesActualizados
            };
        }).ToList();

        return resultado;
    }
    public async Task CancelarVentaAsync(int id_venta)
    {
        var venta = await _ventaRepository.ObtenerPorIdConDetalleAsync(id_venta);

        if (venta == null)
            throw new Exception("Venta no encontrada");

        if (venta.estado == "Cancelada")
            throw new Exception("La venta ya fue cancelada");

        if (venta.estado == "Pagada")
            throw new Exception("No se puede cancelar una venta pagada");

        venta.estado = "Cancelada";

        foreach (var detalle in venta.DetalleVenta)
        {
            var producto = await _productoRepository.ObtenerPorIdAsync(detalle.id_producto);
            if (producto != null)
            {
                producto.stock += detalle.cantidad;
                await _productoRepository.ActualizarAsync(producto);
            }
        }

        await _ventaRepository.ActualizarVentaAsync(venta);
        await _ventaRepository.GuardarCambiosAsync();
    }
    //Recalcular precio producto
    public async Task<VentaDetalleConTotalesDTO> ObtenerVentaConTotalesAsync(int id_venta)
    {
        var venta = await _ventaRepository.ObtenerVentaConDetallesAsync(id_venta);
        if (venta == null) return null;

        var dto = new VentaDetalleConTotalesDTO
        {
            id_venta = venta.id,          // entidad Venta tiene propiedad 'id'
            TotalHistorico = venta.total  // entidad Venta tiene propiedad 'total'
        };



        foreach (var detalle in venta.DetalleVenta)
        {
            var precioActual = detalle.Producto.precio_costo * (1 + detalle.Producto.margen_porcentaje / 100);


            dto.Detalles.Add(new DetalleProductoDTO
            {
                id_producto = detalle.id_producto,
                NombreProducto = detalle.Producto.nombre,
                Cantidad = detalle.cantidad,
                PrecioHistorico = detalle.precio_unitario,  
                PrecioActual = precioActual
            });
        }

        dto.TotalRecalculado = dto.Detalles.Sum(d => d.PrecioActual * d.Cantidad);

        return dto;
    }

}