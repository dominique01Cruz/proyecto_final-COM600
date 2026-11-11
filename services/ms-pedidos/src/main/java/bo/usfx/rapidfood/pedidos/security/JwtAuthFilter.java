package bo.usfx.rapidfood.pedidos.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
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

@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final Logger log = LoggerFactory.getLogger(JwtAuthFilter.class);

    private final RSAPublicKey clavePublica;
    private final String issuer;
    private final String audience;

    public JwtAuthFilter(@Value("${jwt.public-key-path:/app/keys/public.pem}") String rutaClave,
                         @Value("${jwt.issuer:rapidfood}") String issuer,
                         @Value("${jwt.audience:rapidfood-app}") String audience) {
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
            byte[] decodificado = Base64.getDecoder().decode(base64);
            X509EncodedKeySpec spec = new X509EncodedKeySpec(decodificado);
            KeyFactory factory = KeyFactory.getInstance("RSA");
            return (RSAPublicKey) factory.generatePublic(spec);
        } catch (Exception e) {
            log.error("No se pudo cargar la clave publica JWT desde {}", ruta, e);
            throw new IllegalStateException("Clave publica JWT invalida: " + ruta, e);
        }
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String ruta = request.getRequestURI();
        return ruta.equals("/health") || ruta.equals("/metrics")
                || ruta.startsWith("/docs") || ruta.startsWith("/swagger-ui")
                || ruta.startsWith("/v3/api-docs") || ruta.startsWith("/actuator")
                || ruta.equals("/openapi.yaml") || ruta.equals("/");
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
