

namespace KioscoAPI.DTOs
{
    
        public class ClienteDTO
        {
            public int id { get; set; }
        public string Nombre { get; set; }
            public string Telefono { get; set; }
            public string Email { get; set; }
            public bool Activo { get; set; }
            public decimal deuda { get; set; }
            public DateTime fecha_alta { get; set; }
            public string? Observaciones { get; set; }
            public string? Direccion { get; set; }
            public string? TipoCliente { get; set; }
        }
        public class ClienteCreateDTO
        {
            public string Nombre { get; set; }
            public string Telefono { get; set; }
            public string Email { get; set; }
            public bool Activo { get; set; }
            public decimal Deuda { get; set; }
         
            public string? Observaciones { get; set; }
            public string? Direccion { get; set; }
            public string? TipoCliente { get; set; }
            
    }

    public class ClienteConCuentaDTO
    {
        public int id { get; set; }
        public string nombre { get; set; }
        public int id_cuenta { get; set; }
        public string estadoCuenta { get; set; }
        public decimal saldoCuenta { get; set; }
        // Podés agregar más info de cuenta si querés
    }
}

