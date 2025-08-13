using KioscoAPI.DTOs;
namespace KioscoAPI.DTOs
{
    public class VentaDTO//DTO PARA CREAR VENTA
    {
        public DateTime Fecha { get; set; } = DateTime.Now;
        public decimal? Total { get; set; }
        public string TipoVenta { get; set; } = "Contado"; // "Contado" o "Fiado"
        public decimal? saldo_pendiente { get; set; } // Solo para ventas fiadas

        public DateTime? FechaPagoPactado { get; set; }
        public string? Observaciones { get; set; }
        public string? Estado { get; set; }


        public int? id_cliente { get; set; }
        public int id_usuario { get; set; }
        public int? id_cuenta { get; set; }

        public List<DetalleVentaDTO> Detalles { get; set; } 
    }
    public class VentaDetalladaDTO
    {
        public int Id { get; set; }
        public DateTime Fecha { get; set; }
        public decimal Total { get; set; }
        public string TipoVenta { get; set; }
        public string? Estado { get; set; }
        public string? Observaciones { get; set; }

        public string ClienteNombre { get; set; }
        public string UsuarioNombre { get; set; }
        public string ClienteObservaciones { get; set; }

        // Info de la cuenta (si la tiene)
        public int id_cuenta { get; set; }
        public string? CuentaEstado { get; set; }
        public decimal CuentaSaldo { get; set; }


        public List<DetalleVentaDTO> Detalles { get; set; }

        public TicketDTO Ticket { get; set; }
       
    }
    public class VentaFiadaDTO
    {
        public int id{ get; set; }
        public DateTime fecha { get; set; }
        public decimal total { get; set; }
        public string? Tipo_Venta { get; set; }
        public string? estado { get; set; }
        public DateTime? fechaPagoPactado { get; set; }
        public string? observaciones { get; set; }

        // Datos del cliente
        public int id_cliente { get; set; }
        

        // Datos del usuario que registró la venta
        public int id_usuario { get; set; }
        public string UsuarioNombre { get; set; }



    }

    public class ResumenVentaDTO
    {
        public DateTime? fecha { get; set; }         // para agrupado por día
        public int? id_cliente { get; set; }          // para agrupado por cliente
        public string? nombreCliente { get; set; }    // para agrupado por cliente
        public string? observacionesCliente { get; set; }
        public int cantidadVentas { get; set; }
        public decimal totalVentas { get; set; }
      
    }

    // DTO para actualizar precios de producto de una venta existente
    public class VentaActualizadaDTO
    {
        public int id { get; set; }
        public DateTime fecha { get; set; }
        public decimal total { get; set; } // total guardado en la venta (precio viejo)
        public decimal totalActualizado { get; set; } // total recalculado con precio actual
        public string estado { get; set; }
        public List<DetalleActualizadoDTO> detalles { get; set; }
    }

    public class DetalleActualizadoDTO
    {
        public int IdProducto { get; set; }
        public int Cantidad { get; set; }
        public decimal PrecioUnitario { get; set; }
        public decimal Subtotal { get; set; }
    }

}
