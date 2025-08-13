using KioscoAPI.Models;
using KioscoAPI.Repositories;

namespace KioscoAPI.Services
{
   
        public class UsuarioService : IUsuarioService
        {
            private readonly IUsuarioRepository _usuarioRepository;

            public UsuarioService(IUsuarioRepository usuarioRepository)
            {
                _usuarioRepository = usuarioRepository;
            }

            public async Task<List<Usuario>> ObtenerTodosAsync()
            {
                return await _usuarioRepository.ObtenerTodosAsync();
            }

            public async Task<Usuario?> ObtenerPorIdAsync(int id)
            {
                return await _usuarioRepository.ObtenerPorIdAsync(id);
            }

        public async Task ActualizarEstadoAsync(int id, bool activo)
        {
            var usuario = await _usuarioRepository.ObtenerPorIdAsync(id);
            if (usuario == null)
                throw new Exception("Usuario no encontrado");

            usuario.activo = activo;

            await _usuarioRepository.ActualizarEstadoAsync(usuario);
        }

        public async Task DesactivarAsync(int id)
            {
                await _usuarioRepository.DesactivarAsync(id);
            }
        }
    
}
