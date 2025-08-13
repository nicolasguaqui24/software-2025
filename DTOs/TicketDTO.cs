    namespace KioscoAPI.DTOs
{
    public class TicketDTO
    {
        
            public int id { get; set; }
            public string nombreComercio { get; set; }
        public decimal Total { get; set; }
        public string? MetodoPago { get; set; }
    
            public int id_cuenta { get; set; }
            public decimal Monto { get; set; }
            public DateTime Fecha { get; set; }
            public string Estado { get; set; } = "Pendiente"; // o "Pagado"

        // 🔹 Datos de la venta asociada
        public int id_venta{ get; set; }
        public string tipo_venta { get; set; }   // "Contado" o "Fiado"
        public string? EstadoVenta { get; set; }
        public int id_cliente { get; set; }


        // Agregá estas propiedades:
        public string? NombreCliente { get; set; }
        public string? NombreUsuario { get; set; }
        public string? Observaciones { get; set; }
        // 🔹 Lista de productos vendidos
        public List<TicketProductoDTO> Productos { get; set; } = new();
        public class TicketProductoDTO
        {
            public string nombreProducto { get; set; }
            public int cantidad { get; set; }
            public decimal precioUnitario { get; set; }
            public decimal Subtotal { get; set; }
        }

    }


    
}
