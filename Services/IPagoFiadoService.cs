using KioscoAPI.DTOs;
using KioscoAPI.Models;

namespace KioscoAPI.Services
{
    public interface IPagoFiadoService
    {
 

        Task<IEnumerable<PagoFiadoLeerDTO>> ListarPagosPorClienteAsync(int id_cliente);
        Task<IEnumerable<PagoFiadoLeerDTO>> RegistrarPagoLoteAsync(LotePagoVentaDTO dto);

        


    }
}
