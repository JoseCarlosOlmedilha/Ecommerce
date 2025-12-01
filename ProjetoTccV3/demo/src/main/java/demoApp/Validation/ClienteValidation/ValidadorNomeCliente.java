package demoApp.Validation.ClienteValidation;

import org.springframework.stereotype.Component;

import demoApp.Dto.ClienteDTO;

@Component
public class ValidadorNomeCliente implements ValidadorCliente{

    @Override
    public void validar(ClienteDTO clienteDTO) {

        if (clienteDTO.getNome() == null || clienteDTO.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do cliente não pode ser vazio.");
        }
    }

}
