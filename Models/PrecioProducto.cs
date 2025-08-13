using System.ComponentModel.DataAnnotations.Schema;

namespace KioscoAPI.Models
{
    public class PrecioProducto
    {
        public int id { get; set; }
        public DateTime fecha_desde { get; set; }
        public decimal precio { get; set; }

        // FK a Producto    
        public int id_producto { get; set; }
        [ForeignKey("id_producto")]
        public Producto Producto { get; set; }
        // FK a Proveedor
        public int id_proveedor { get; set; }
        [ForeignKey("id_proveedor")]
        public Proveedore Proveedore { get; set; }

        // FK a Categoria
        public int id_categoria { get; set; }
        [ForeignKey("id_categoria")]
        public Categoria Categoria { get; set; }
    }

    //CLASE NO APLICA
}
