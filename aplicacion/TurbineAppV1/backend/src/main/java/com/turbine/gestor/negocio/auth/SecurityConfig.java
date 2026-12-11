package com.turbine.gestor.negocio.auth;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.context.SecurityContextHolderFilter;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    /** El filtro de sesiones solo debe ejecutarse dentro de la cadena de seguridad, no como filtro suelto. */
    @Bean
    public org.springframework.boot.web.servlet.FilterRegistrationBean<SesionFilter> noRegistrarSesionFilter(SesionFilter f) {
        var r = new org.springframework.boot.web.servlet.FilterRegistrationBean<>(f);
        r.setEnabled(false);
        return r;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, SesionFilter sesionFilter) throws Exception {
        http
            // Demo: API JSON consumida por la propia web; sin CSRF para simplificar (no es un requisito de la entrega)
            .csrf(AbstractHttpConfigurer::disable)
            .formLogin(AbstractHttpConfigurer::disable)
            .httpBasic(AbstractHttpConfigurer::disable)
            .logout(AbstractHttpConfigurer::disable)
            .addFilterAfter(sesionFilter, SecurityContextHolderFilter.class)
            .authorizeHttpRequests(a -> a
                .requestMatchers("/api/auth/login").permitAll()
                .requestMatchers("/api/externos/**").permitAll()   // webhook de la pasarela simulada
                .requestMatchers("/api/v1/**").permitAll()         // API para Brain: se autoriza con clave (X-API-Key)
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll())                          // la web (React) es estática
            .exceptionHandling(e -> e.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));
        return http.build();
    }
}
