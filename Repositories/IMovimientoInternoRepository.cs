using KioscoAPI.DTOs;
using KioscoAPI.Models;
using KioscoAPI.Repositories;
using KioscoAPI.Services;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
namespace KioscoAPI.Repositories
{
    public interface IMovimientoInternoRepository
    {

        Task<MovimientoInterno> RegistrarMovimientoInternoAsync(MovimientoInterno movimiento);
        Task<MovimientoInterno> ObtenerMovimientoConDetalleAsync(int id);
        Task<List<MovimientoInterno>> ObtenerTodosConDetalleAsync();
       



    }
}
