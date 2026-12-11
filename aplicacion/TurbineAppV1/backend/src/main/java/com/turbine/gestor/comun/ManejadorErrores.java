package com.turbine.gestor.comun;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.Map;

@RestControllerAdvice
public class ManejadorErrores {

    @ExceptionHandler(NegocioException.class)
    public ResponseEntity<Map<String, String>> negocio(NegocioException e) {
        return ResponseEntity.status(e.getStatus()).body(Map.of("error", e.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, String>> validacion(MethodArgumentNotValidException e) {
        var campo = e.getBindingResult().getFieldErrors().stream().findFirst();
        String msg = campo.map(f -> f.getField() + ": " + f.getDefaultMessage()).orElse("Datos no válidos");
        return ResponseEntity.badRequest().body(Map.of("error", msg));
    }

    /** Las restricciones del ER (UNIQUE, CHECK, disparadores) llegan aquí si algo se escapa a las validaciones. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> integridad(DataIntegrityViolationException e) {
        String detalle = e.getMostSpecificCause().getMessage();
        if (detalle != null && detalle.contains("\n")) detalle = detalle.substring(0, detalle.indexOf('\n'));
        return ResponseEntity.status(409).body(Map.of("error", "La base de datos ha rechazado la operación: " + detalle));
    }
}
