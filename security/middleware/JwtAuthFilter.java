package bo.usfx.rapidfood.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyFactory;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.List;

/**
 * Filtro JWT RS256 canonico de RapidFood.
 * Replicado en ms-pedidos (bo.usfx.rapidfood.pedidos.security.JwtAuthFilter).
 * Valida: firma RS256, exp, iss, aud y extrae rol para ROLE_<ROL>.
 */
public class JwtAuthFilter extends OncePerRequestFilter {

    private final RSAPublicKey clavePublica;
    private final String issuer;
    private final String audience;

    public JwtAuthFilter(@Value("${jwt.public-key-path}") String rutaClave,
                         @Value("${jwt.issuer}") String issuer,
                         @Value("${jwt.audience}") String audience) {
        this.clavePublica = cargarClavePublica(rutaClave);
        this.issuer = issuer;
        this.audience = audience;
    }

    private static RSAPublicKey cargarClavePublica(String ruta) {
        try {
            String pem = Files.readString(Path.of(ruta), StandardCharsets.UTF_8);
            String base64 = pem
                    .replace("-----BEGIN PUBLIC KEY-----", "")
                    .replace("-----END PUBLIC KEY-----", "")
                    .replaceAll("\\s", "");
            KeyFactory factory = KeyFactory.getInstance("RSA");
            return (RSAPublicKey) factory.generatePublic(
                    new X509EncodedKeySpec(Base64.getDecoder().decode(base64)));
        } catch (Exception e) {
            throw new IllegalStateException("Clave publica JWT invalida: " + ruta, e);
        }
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String cabecera = request.getHeader("Authorization");
        if (cabecera != null && cabecera.startsWith("Bearer ")) {
            try {
                Claims claims = Jwts.parser()
                        .verifyWith(clavePublica)
                        .requireIssuer(issuer)
                        .requireAudience(audience)
                        .build()
                        .parseSignedClaims(cabecera.substring(7))
                        .getPayload();
                String rol = claims.get("rol", String.class);
                if (rol == null) {
                    rol = "cliente";
                }
                UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                        claims.getSubject(), null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + rol.toUpperCase())));
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();
            }
        }
        filterChain.doFilter(request, response);
    }
}
