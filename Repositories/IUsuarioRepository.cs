using KioscoAPI.Models;
using System.Threading.Tasks;
using KioscoAPI.DTOs;

namespace KioscoAPI.Repositories
{
    public interface IUsuarioRepository 
    {
        Task<Usuario?> GetByUsuarioAsync(string usuario);
        Task CrearAsync(Usuario usuario);

        //Metodo para crear cliente (Pasa numero usuario quien creo)
        Task<bool> ExistePorIdAsync(int id);

        //Metodos para Endpoint UsuariosController
           Task<List<Usuario>> ObtenerTodosAsync();
        Task<Usuario?> ObtenerPorIdAsync(int id);
        Task ActualizarEstadoAsync(Usuario usuario);
        Task DesactivarAsync(int id);
    }
}
