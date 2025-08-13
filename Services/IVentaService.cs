using KioscoAPI.DTOs;
using KioscoAPI.Models;
using System.Threading.Tasks;

namespace KioscoAPI.Services
{
    public interface IVentaService
    {
        Task<Venta> CrearVentaDesdeDTOAsync(VentaDTO dto);
        Task<List<VentaFiadaDTO>> ObtenerVentasFiadasPendientesPorClienteAsync(int id_cliente);
        Task<List<ResumenVentaDTO>> ObtenerResumenVentasAsync(DateTime desde, DateTime hasta, string agrupado);
        Task<List<VentaActualizadaDTO>> ObtenerVentasPendientesConPrecioActualizadoPorClienteAsync(int id_cliente);

        Task<List<VentaDetalladaDTO>> ObtenerUltimasAsync();

        Task<VentaDetalladaDTO> ObtenerVentaDetalladaAsync(int id);
        Task CancelarVentaAsync(int id_venta);

        // Si luego agregas más métodos públicos al servicio, los defines aquí
        //recalcular precio producto
        Task <VentaDetalleConTotalesDTO> ObtenerVentaConTotalesAsync(int id_venta);
    }
}