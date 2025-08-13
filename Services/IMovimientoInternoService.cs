using KioscoAPI.Services;
using KioscoAPI.DTOs;
using KioscoAPI.Models;
using System.Threading.Tasks;
using KioscoAPI.Repositories;

namespace KioscoAPI.Services
{
    public interface IMovimientoInternoService
    {

        Task<MovimientoInterno> CrearMovimientoInternoAsync(MovimientoInternoDTO dto);
        Task<MovimientoInternoResponseDTO> ObtenerMovimientoDTOAsync(int id);
        Task<List<MovimientoInternoResponseDTO>> ObtenerTodosMovimientosDTOAsync();

    }
}
