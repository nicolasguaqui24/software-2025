using KioscoAPI.Models;
using Microsoft.EntityFrameworkCore;
using KioscoAPI.Data;
using KioscoAPI.Controllers;
using KioscoAPI.Services;
using KioscoAPI.Repositories;
using System.Threading.Tasks;
using KioscoAPI.DTOs;



namespace KioscoAPI.Repositories
{
    public class CuentaRepository : ICuentaRepository
    {
        private readonly KioscoDbContext _context;
        public CuentaRepository(KioscoDbContext context)
        {
            _context = context;
        }
        public async Task<Cuenta> CrearCuentaAsync(Cuenta cuenta)
        {
            _context.Cuentas.Add(cuenta);
            await _context.SaveChangesAsync();
            return cuenta;
        }
        public async Task ActualizarCuentaAsync(Cuenta cuenta)
        {
            _context.Cuentas.Update(cuenta);
            await _context.SaveChangesAsync();
        }
        public async Task<Cuenta> ObtenerPorClienteIdAsync(int id_cliente)
        {
            return await _context.Cuentas.FirstOrDefaultAsync(c => c.id_cliente == id_cliente);
        }


        public async Task<Cuenta> ObtenerCuentaActivaPorClienteIdAsync(int id_cliente)
        {
            return await _context.Cuentas
                .Where(c => c.id_cliente == id_cliente && c.Estado == "true")
                .FirstOrDefaultAsync();
        }
    }
}   
