using KioscoAPI.Models;
using KioscoAPI.DTOs;
public interface IPagoFiadoRepository
{
    Task<PagoFiado> CrearPagoAsync(PagoFiado pago);
    Task<IEnumerable<PagoFiado>> ObtenerPorClienteAsync(int id_cliente);
    // Otros métodos que necesites
}