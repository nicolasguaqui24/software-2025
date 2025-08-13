using System;
using System.Threading.Tasks;
using System.Collections.Generic;
using System.Linq;
using KioscoAPI.Models;
using KioscoAPI.Data;
using Microsoft.EntityFrameworkCore;
using KioscoAPI.DTOs;

namespace KioscoAPI.Repositories
{
    public class UsuarioRepository : IUsuarioRepository
    {
        private readonly KioscoDbContext _context;
        public UsuarioRepository(KioscoDbContext context)
        {
            _context = context;
        }


        public async Task<Usuario?> GetByUsuarioAsync(string usuario)
        {
            return await _context.Usuarios.FirstOrDefaultAsync(u => u.usuario == usuario);
        }
        public async Task CrearAsync(Usuario usuario)
        {   
            await _context.Usuarios.AddAsync(usuario);
            await _context.SaveChangesAsync();
        }
        public async Task<bool> ExistePorIdAsync(int id)
        {
            return await _context.Set<Usuario>().AnyAsync(u => u.id == id);
        }
        //

        public async Task<List<Usuario>> ObtenerTodosAsync()
        {
            return await _context.Usuarios.ToListAsync();
        }

        public async Task<Usuario?> ObtenerPorIdAsync(int id)
        {
            return await _context.Usuarios.FindAsync(id);
        }

        public async Task ActualizarEstadoAsync(Usuario usuario)
        {
            _context.Usuarios.Update(usuario);
            await _context.SaveChangesAsync();
        }

        public async Task DesactivarAsync(int id)
        {
            var usuario = await _context.Usuarios.FindAsync(id);
            if (usuario != null)
            {
                usuario.activo = false;
                _context.Usuarios.Update(usuario);
                await _context.SaveChangesAsync();
            }

        }
    }
}