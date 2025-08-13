using System.Text.Json.Serialization;

namespace KioscoAPI.DTOs
{
    
        public class ProductoDTO
        {
            public int Id { get; set; }
            public string Nombre { get; set; }
            public string Descripcion { get; set; }
        public decimal precio_costo { get; set; }       // nuevo
        public decimal margen_porcentaje { get; set; }  // nuevo
        public int Stock { get; set; }
            public int StockMinimo { get; set; }
            public long CodigoBarra { get; set; }
            public bool Estado { get; set; }
            public int id_categoria { get; set; }
            public int id_proveedor { get; set; }
        [JsonInclude]
        public decimal PrecioVenta => precio_costo * (1 + margen_porcentaje / 100);
    }

        public class ProductoCreateDTO
        {
            public string Nombre { get; set; }
            public string Descripcion { get; set; }
        public decimal precio_costo { get; set; }       // nuevo
        public decimal margen_porcentaje { get; set; }  // nuevo
        public int Stock { get; set; }
        
        public int stock_minimo { get; set; }
            public long CodigoBarra { get; set; }
            public bool Estado { get; set; }
            public int id_categoria { get; set; }
            public int id_proveedor { get; set; }
        }
    public class ProductoUpdateDTO
    {
        public int Id { get; set; }
        public string Nombre { get; set; }
        public string Descripcion { get; set; }
        public decimal precio_costo { get; set; }       // nuevo
        public decimal margen_porcentaje { get; set; }  // nuevo
        public int Stock { get; set; }
        public int StockMinimo { get; set; }
        public long CodigoBarra { get; set; }
        public bool Estado { get; set; }
        public int id_categoria { get; set; }
        public int id_proveedor { get; set; }
    }
}
