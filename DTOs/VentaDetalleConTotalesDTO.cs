namespace KioscoAPI.DTOs
{
   
        public class VentaDetalleConTotalesDTO
        {
            public int id_venta { get; set; }
            public decimal TotalHistorico { get; set; }
            public decimal TotalRecalculado { get; set; }
            public List<DetalleProductoDTO> Detalles { get; set; } = new List<DetalleProductoDTO>();
        }

        public class DetalleProductoDTO
        {
            public int id_producto { get; set; }
            public string NombreProducto { get; set; }
            public int Cantidad { get; set; }
            public decimal PrecioHistorico { get; set; }
            public decimal PrecioActual { get; set; }
            public decimal SubtotalHistorico => Cantidad * PrecioHistorico;
            public decimal SubtotalActual => Cantidad * PrecioActual;
        }
    }
