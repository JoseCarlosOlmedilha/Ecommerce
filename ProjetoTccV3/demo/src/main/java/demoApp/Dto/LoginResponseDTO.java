package demoApp.Dto;

public record LoginResponseDTO(
    String token,
    Long clienteId,
    String nome
) {}
