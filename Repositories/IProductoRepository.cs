using KioscoAPI.Models;
using System.Collections.Generic;
using System.Threading.Tasks;
using KioscoAPI.DTOs;
using KioscoAPI.Services;
using KioscoAPI.Repositories;
using System.Linq;


namespace KioscoAPI.Repositories
{
    public interface IProductoRepository
    {
        Task<IEnumerable<Producto>> GetAllAsync();
        Task<Producto> GetByIdAsync(int id);
        Task<Producto> GetByCodigoBarraAsync(long codigoBarra);
        Task AddAsync(Producto producto);
        Task UpdateAsync(Producto producto);
        Task DeleteAsync(int id);
        Task ActualizarAsync(Producto producto);
        Task<Producto?> ObtenerPorIdAsync(int id);
        Task<List<Producto>> ObtenerUltimosPAsync();
                Task<List<Producto>> ObtenerBajoStockAsync();

        //Cancelar venta
        
    }


}