using KioscoAPI.Models;
using KioscoAPI.Controllers;
using KioscoAPI.Services;
using KioscoAPI.DTOs;
using KioscoAPI.Data;
using KioscoAPI.Repositories;

namespace KioscoAPI.Repositories
{
    public interface ICuentaRepository
    {
        Task<Cuenta> ObtenerPorClienteIdAsync(int id_cliente);
        Task ActualizarCuentaAsync(Cuenta cuenta);
        Task<Cuenta> CrearCuentaAsync(Cuenta cuenta);
        Task<Cuenta> ObtenerCuentaActivaPorClienteIdAsync(int id_cliente);
    }
}
