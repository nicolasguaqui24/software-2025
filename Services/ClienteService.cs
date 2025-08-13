        using KioscoAPI.Controllers;
        using KioscoAPI.Data;
        using KioscoAPI.DTOs;
        using KioscoAPI.Models;
        using KioscoAPI.Repositories;

        using Microsoft.EntityFrameworkCore;
        using System.Collections.Generic;
        using System.Linq;
        using System.Threading.Tasks;

        namespace KioscoAPI.Services
        {
            public class ClienteService : IClienteService
            {
                private readonly IClienteRepository _repository;
                private readonly ICuentaRepository _cuentaRepository;
                private readonly IUsuarioRepository _usuarioRepository;


                public ClienteService(IClienteRepository repository, ICuentaRepository cuentaRepository, IUsuarioRepository usuarioRepository)
                {
                    _repository = repository;
                    _cuentaRepository = cuentaRepository;
                    _usuarioRepository = usuarioRepository;
                }

                public async Task<List<ClienteDTO>> ObtenerTodosAsync()
                {
                    var clientes = await _repository.ObtenerTodosAsync();
                    return clientes.Select(c => MapToDTO(c)).ToList();
                }

                public async Task<ClienteDTO> ObtenerPorIdAsync(int id_cliente)
                {
                    var cliente = await _repository.ObtenerPorIdAsync(id_cliente);
                    if (cliente == null)
                        return null;

                    return MapToDTO(cliente);
                }
        public async Task<ClienteConCuentaDTO> ObtenerClienteConCuentaAsync(int id_cliente)
        {
            var cliente = await _repository.ObtenerPorIdConCuentaAsync(id_cliente);
            if (cliente == null) return null;

            return new ClienteConCuentaDTO
            {
                id = cliente.id,
                nombre = cliente.nombre,
                // Otros campos del cliente que necesites

                id_cuenta = cliente.Cuenta.id,
                estadoCuenta = cliente.Cuenta.Estado,
                saldoCuenta = cliente.Cuenta.Saldo,
            };
        }

        public async Task<ClienteDTO> CrearClienteAsync(ClienteCreateDTO clienteDto, int id_usuario)

                {
                    var usuarioExiste = await _usuarioRepository.ExistePorIdAsync(id_usuario);
                    if (!usuarioExiste)
                        throw new Exception($"No existe un usuario con ID ");

                    var cliente = new Cliente
                    {
                
                        nombre = clienteDto.Nombre,
                        telefono = clienteDto.Telefono,
                        email = clienteDto.Email,
                        activo = clienteDto.Activo,
                        deuda = clienteDto.Deuda,
                        fecha_alta = DateTime.UtcNow,
                        observaciones = clienteDto.Observaciones,
                        direccion = clienteDto.Direccion,
                        tipo_cliente = clienteDto.TipoCliente,
                        id_usuario = id_usuario // ID del usuario que crea el cliente
                    };

                    var nuevoCliente = await _repository.CrearClienteAsync(cliente);
                    var cuenta = new Cuenta
                    {
                 
                        Saldo = 0,
                        Estado = "true",
                        Observaciones = "Sin observaciones",
                        id_cliente = nuevoCliente.id,
                        id_usuario = id_usuario
                    };

                    await _cuentaRepository.CrearCuentaAsync(cuenta);
                    return MapToDTO(nuevoCliente);
                }

                private ClienteDTO MapToDTO(Cliente c) =>
                    new ClienteDTO
                    {
                        id = c.id,
                        Nombre = c.nombre,
                   
                        Telefono = c.telefono,
                        Email = c.email,
                        Activo = c.activo,
                        deuda = c.deuda,
                   
                        Observaciones = c.observaciones,
                        Direccion = c.direccion,
                        TipoCliente = c.tipo_cliente
                    };
            }
        }