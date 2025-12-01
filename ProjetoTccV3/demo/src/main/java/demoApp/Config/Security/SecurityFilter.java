package demoApp.Config.Security;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import demoApp.Repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class SecurityFilter extends OncePerRequestFilter {

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        // ===== VERIFICA SE É UMA ROTA PÚBLICA =====
        String path = request.getRequestURI();
        String method = request.getMethod();

        // Lista de rotas públicas que NÃO precisam de token
        if (isPublicRoute(path, method)) {
            filterChain.doFilter(request, response);
            return; // ← SAI DO FILTRO SEM VALIDAR TOKEN
        }
        // ==========================================

        var tokenJWT = recuperarToken(request);

        if (tokenJWT != null) {
            try {
                var subject = tokenService.getSubject(tokenJWT);
                var user = usuarioRepository.findByLogin(subject);

                var authentication = new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(authentication);
                
            } catch (Exception e) {
                // Token inválido ou expirado
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                response.getWriter().write("Token inválido ou expirado!");
                return;
            }
        }

        filterChain.doFilter(request, response);
    }

    // ===== MÉTODO PARA VERIFICAR ROTAS PÚBLICAS =====
    private boolean isPublicRoute(String path, String method) {
        return (path.equals("/login") && method.equals("POST")) ||
               (path.equals("/cliente") && method.equals("POST")) ||
               (path.equals("/usuario/cadastrar") && method.equals("POST")) ||
               path.equals("/error");
    }

    public String recuperarToken(HttpServletRequest request) {
        var authorizationHeader = request.getHeader("Authorization");
        if (authorizationHeader != null) {
            return authorizationHeader.replace("Bearer ", "");
        }

        return null;
    }
}