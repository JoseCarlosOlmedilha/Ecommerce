package demoApp.Controller;




import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import demoApp.Config.Security.TokenService;
import demoApp.Dto.AuthenticationDto;
import demoApp.Dto.LoginResponseDTO;
import demoApp.Entities.Usuario;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/login")
public class AuthenticationController {

    
   @Autowired
    private AuthenticationManager manager;

    @Autowired
    private TokenService tokenService;

    @PostMapping
    public ResponseEntity<LoginResponseDTO> efetuarLogin(@RequestBody @Valid AuthenticationDto authDto){

        var autenticationToken = new UsernamePasswordAuthenticationToken(
            authDto.login(), 
            authDto.senha()
        );
        var authentication = manager.authenticate(autenticationToken);

        Usuario usuario = (Usuario) authentication.getPrincipal();
        var tokenJWT = tokenService.gerarToken(usuario);

        // Retorna token + clienteId + nome
        var response = new LoginResponseDTO(
            tokenJWT,
            usuario.getCliente().getId(),
            usuario.getCliente().getNome()
        );

        return ResponseEntity.ok(response);
    }
    
    

}
