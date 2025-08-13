namespace KioscoAPI.DTOs
{
    
        public class PagoFiadoCreateDTO
        {
            public decimal monto { get; set; }
            public DateTime fechaPago { get; set; }
            public int id_venta { get; set; }
            public int id_cliente { get; set; }
            public int id_usuario { get; set; }
        }

        public class PagoFiadoLeerDTO
        {
            public int id { get; set; }
            public decimal monto { get; set; }
            public DateTime fechaPago { get; set; }
            public int id_venta { get; set; }
            public int id_cliente { get; set; }
            public int id_usuario { get; set; }

            // Opcional: incluir info extra si querés, pero con cuidado para no exponer demasiado
           //public string NombreCliente { get; set; }
            //public string NombreUsuario { get; set; }
        }

    
    public class VentaPagoItemDTO
    {
        public int id_venta { get; set; }
        public decimal monto { get; set; } // se espera que coincida con el total de la venta
    }

    public class LotePagoVentaDTO
    {
        public int id_cliente { get; set; }
        public int id_usuario { get; set; }
        public DateTime fechaPago { get; set; }
        public List<VentaPagoItemDTO> ventas { get; set; } = new();
    }
}
