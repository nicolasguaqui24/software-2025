    using KioscoAPI.DTOs;
    using KioscoAPI.Models;
    using KioscoAPI.Repositories;
    using KioscoAPI.Services;
    using Microsoft.EntityFrameworkCore;
    using System.Threading.Tasks;
using KioscoAPI.Controllers;
using KioscoAPI.Data;


public class PagoFiadoService : IPagoFiadoService
{
    private readonly IPagoFiadoRepository _pagoRepository;
    private readonly ICuentaRepository _cuentaRepository;
    private readonly IClienteRepository _clienteRepository;
    private readonly IVentaRepository _ventaRepository;
    private readonly KioscoDbContext _context;

    public PagoFiadoService(IPagoFiadoRepository pagoRepository, ICuentaRepository cuentaRepository, IClienteRepository clienteRepository, IVentaRepository ventaRepository, KioscoDbContext context)
    {
        _pagoRepository = pagoRepository;
        _cuentaRepository = cuentaRepository;
        _clienteRepository = clienteRepository;
        _ventaRepository = ventaRepository;
        _context = context;
    }

    public async Task<IEnumerable<PagoFiadoLeerDTO>> RegistrarPagoLoteAsync(LotePagoVentaDTO dto)
    {
        var resultados = new List<PagoFiadoLeerDTO>();
        
        // Validar cuenta del cliente

        var cuenta = await _cuentaRepository.ObtenerCuentaActivaPorClienteIdAsync(dto.id_cliente);
        if (cuenta == null)
            throw new Exception($"Cuenta no encontrada para el cliente {dto.id_cliente}");

        foreach (var ventaItem in dto.ventas)
        {
            
            if (ventaItem.monto > cuenta.Saldo)
                throw new Exception($"El monto {ventaItem.monto} supera el saldo disponible");
             
              var Consultaventa = await _ventaRepository.ObtenerPorIdAsync(ventaItem.id_venta);
        if (Consultaventa == null)
            throw new Exception($"Venta con ID {ventaItem.id_venta} no encontrada");
        if (Consultaventa.id_cliente != dto.id_cliente)
            throw new Exception($"La venta {ventaItem.id_venta} no pertenece al cliente {dto.id_cliente}");
        if (Consultaventa.estado == "Pagado")
            throw new Exception($"La venta {ventaItem.id_venta} ya fue pagada");

            cuenta.Saldo -= ventaItem.monto;
            await _cuentaRepository.ActualizarCuentaAsync(cuenta);

            // Registrar pago
            var pago = new PagoFiado
            {
                monto = ventaItem.monto,
                fecha_pago = dto.fechaPago,
                id_cliente = dto.id_cliente,
                id_usuario = dto.id_usuario,
                id_venta = ventaItem.id_venta
            };

            var nuevoPago = await _pagoRepository.CrearPagoAsync(pago);

            // Marcar venta como pagada
            var venta = await _ventaRepository.ObtenerPorIdAsync(ventaItem.id_venta);
            if (venta != null)
            {
                venta.estado = "Pagado";
                await _ventaRepository.ActualizarAsync(venta);
            }

            resultados.Add(new PagoFiadoLeerDTO
            {
                id = nuevoPago.id,
                monto = nuevoPago.monto,
                fechaPago = nuevoPago.fecha_pago,
                id_cliente = nuevoPago.id_cliente,
                id_usuario = nuevoPago.id_usuario,
                id_venta = nuevoPago.id_venta
            });
        }

        return resultados;
    }

    public async Task<IEnumerable<PagoFiadoLeerDTO>> ListarPagosPorClienteAsync(int id_cliente)
    {
        var pagos = await _pagoRepository.ObtenerPorClienteAsync(id_cliente);

        return pagos.Select(p => new PagoFiadoLeerDTO
        {
            id = p.id,
            monto = p.monto,
            fechaPago = p.fecha_pago,
            id_cliente = p.id_cliente,
            id_usuario = p.id_usuario,
            id_venta = p.id_venta
        });
    }




}