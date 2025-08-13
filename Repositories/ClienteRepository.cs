using KioscoAPI.Data;
using KioscoAPI.Models;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Threading.Tasks;
using KioscoAPI.Repositories;
using KioscoAPI.DTOs;
using KioscoAPI.Services;
namespace KioscoAPI.Repositories
{
    public class ClienteRepository : IClienteRepository
    {
        private readonly KioscoDbContext _context;

        public ClienteRepository(KioscoDbContext context)
        {
            _context = context;
        }

        public async Task<List<Cliente>> ObtenerTodosAsync()
        {
            return await _context.Clientes.ToListAsync();
        }
        public async Task<Cliente> ObtenerPorIdAsync(int id_usuario)
        {
            return await _context.Clientes.FindAsync(id_usuario);
        }

        public async Task<Cliente> ObtenerPorIdConCuentaAsync(int id_cliente)
        {
            return await _context.Clientes
                .Include(c => c.Cuenta)
                .FirstOrDefaultAsync(c => c.id == id_cliente);
        }

        public async Task<Cliente> CrearClienteAsync(Cliente cliente)
        {
            _context.Clientes.Add(cliente);
            await _context.SaveChangesAsync();
            return cliente;
        }
        public async Task ActualizarAsync(Cliente cliente)
        {
            _context.Clientes.Update(cliente);
            await _context.SaveChangesAsync();
        }

    }
}