using KioscoAPI.DTOs;
using KioscoAPI.Models;

namespace KioscoAPI.Repositories
{
    public interface IVentaRepository
    {
        Task<Venta> CrearVentaAsync(Venta venta);
        Task<List<Venta>> ObtenerTodasAsync();
        Task<Venta?> ObtenerPorIdAsync(int id);
        Task<bool> CancelarVentaAsync(int id);
        Task<List<VentaDetalladaDTO>> ObtenerUltimasAsync();
        Task<decimal> ObtenerDeudaPorClienteAsync(int id_cliente);
        Task<List<VentaFiadaDTO>> ObtenerVentasFiadasPendientesPorClienteAsync(int id_cliente);//Front PagoFiado
        Task ActualizarAsync(Venta venta);
        Task<List<ResumenVentaDTO>> ObtenerResumenVentasAsync(DateTime desde, DateTime hasta, string agrupado);//Venta por periodo
        Task<List<Venta>> ObtenerVentasPendientesConDetallesAsync(int id_cliente);

        //Cancelar vent
        Task<Venta> ObtenerPorIdConDetalleAsync(int id_venta);  // Para obtener venta con detalles incluidos

        Task ActualizarVentaAsync(Venta venta);               // Para actualizar entidad Venta

        Task GuardarCambiosAsync();

        //Cambio precio producto
        Task<Venta> ObtenerVentaConDetallesAsync(int id_venta);



    }
}
