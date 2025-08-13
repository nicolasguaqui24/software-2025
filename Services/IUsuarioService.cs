using KioscoAPI.DTOs;
using KioscoAPI.Models;
using Microsoft.AspNetCore.Identity.Data;

namespace KioscoAPI.Services
{
   
        public interface IUsuarioService
        {
            Task<List<Usuario>> ObtenerTodosAsync();
            Task<Usuario?> ObtenerPorIdAsync(int id);
            Task ActualizarEstadoAsync(int id, bool activo);
            Task DesactivarAsync(int id);
        }
    
}