using KioscoAPI.Models;
using System.Collections.Generic;
using System.Threading.Tasks;
using KioscoAPI.DTOs;
using KioscoAPI.Services;
using KioscoAPI.Repositories;

namespace KioscoAPI.Repositories
{
    public interface IClienteRepository
    {
        Task<List<Cliente>> ObtenerTodosAsync();
        Task<Cliente> ObtenerPorIdAsync(int id_usuario);
        Task<Cliente> CrearClienteAsync(Cliente cliente);
      
        Task<Cliente> ObtenerPorIdConCuentaAsync(int id);
        Task ActualizarAsync(Cliente cliente); 
    }
}