namespace KioscoAPI.DTOs
{
    public class MovimientoInternoDTO
    {
       
     
        public string motivo { get; set; } // "Consumo", "Rotura", etc.
        
        public int cantidad{ get; set; } // Cantidad total de productos en el movimiento

        public int id_usuario { get; set; }
        public int id_producto { get; set; }
    }


    public class MovimientoInternoResponseDTO
    {
        public int id { get; set; }
        public string nombreUsuario { get; set; }
        public string nombreProducto { get; set; }
        public string categoria { get; set; }
        public string proveedor { get; set; }
        public int cantidad { get; set; }
        public DateTime fecha { get; set; }
    }
}
