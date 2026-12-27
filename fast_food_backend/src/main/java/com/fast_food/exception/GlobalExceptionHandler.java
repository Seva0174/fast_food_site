package com.fast_food.exception;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;


@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private static ResponseEntity<Map<String, Object>> reponse(HttpStatus statut, String message) {
        Map<String, Object> response = new HashMap<>();
        response.put("timestamp", LocalDateTime.now());
        response.put("status", statut.value());
        response.put("error", statut.getReasonPhrase());
        response.put("message", message);
        return new ResponseEntity<>(response, statut);
    }

    // Route inconnue : 404 (sans ce handler, elle tombait dans l'erreur 500)
    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<Map<String, Object>> handleRouteInconnue(NoResourceFoundException ex) {
        return reponse(HttpStatus.NOT_FOUND, "Cette adresse n'existe pas : /" + ex.getResourcePath());
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<Map<String, Object>> handleMethode(HttpRequestMethodNotSupportedException ex) {
        return reponse(HttpStatus.METHOD_NOT_ALLOWED, "Méthode " + ex.getMethod() + " non autorisée sur cette adresse.");
    }

    // Requete mal formee : JSON illisible, valeur d'enum inconnue, id non numerique, parametre ou fichier absent
    @ExceptionHandler({
            HttpMessageNotReadableException.class,
            MethodArgumentTypeMismatchException.class,
            MissingServletRequestParameterException.class,
            MissingServletRequestPartException.class
    })
    public ResponseEntity<Map<String, Object>> handleRequeteInvalide(Exception ex) {
        String message = "Le contenu de la requête est invalide.";
        if (ex instanceof MethodArgumentTypeMismatchException e) {
            message = "Valeur invalide pour « " + e.getName() + " » : " + e.getValue();
        } else if (ex instanceof MissingServletRequestParameterException e) {
            message = "Paramètre obligatoire manquant : " + e.getParameterName();
        } else if (ex instanceof MissingServletRequestPartException e) {
            message = "Fichier obligatoire manquant : " + e.getRequestPartName();
        }
        return reponse(HttpStatus.BAD_REQUEST, message);
    }

    // Contrainte de la base violee (doublon, element encore utilise ailleurs) : 409 plutot que 500
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleConflit(DataIntegrityViolationException ex) {
        log.warn("Contrainte de la base violée : {}", ex.getMostSpecificCause().getMessage());
        String cause = String.valueOf(ex.getMostSpecificCause().getMessage()).toLowerCase();
        String message = cause.contains("duplicate") || cause.contains("unique")
                ? "Cet élément existe déjà."
                : "Opération impossible : cet élément est lié à d'autres données (commandes, recettes...).";
        return reponse(HttpStatus.CONFLICT, message);
    }
    
    // Erreur 404
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleResourceNotFound(ResourceNotFoundException ex) {
        Map<String, Object> response = new HashMap<>();
        response.put("timestamp", LocalDateTime.now());
        response.put("status", HttpStatus.NOT_FOUND.value());
        response.put("error", "Not Found");
        response.put("message", ex.getMessage());

        return new ResponseEntity<>(response, HttpStatus.NOT_FOUND);
    }
    // Erreur bad request 400
    @ExceptionHandler({IllegalStateException.class, IllegalArgumentException.class})
    public ResponseEntity<Map<String, Object>> handleBadRequest(RuntimeException ex) {
        Map<String, Object> response = new HashMap<>();
        response.put("timestamp", LocalDateTime.now());
        response.put("status", HttpStatus.BAD_REQUEST.value());
        response.put("error", "Bad Request");
        response.put("message", ex.getMessage());

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }

    //erreur 403
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<?> handleAccessDenied(AccessDeniedException ex) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of(
                "status", 403,
                "error", "Forbidden",
                "message", ex.getMessage()
        ));
    }
    
    // erreur 500
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGlobalException(Exception ex) {

        Map<String, Object> response = new HashMap<>();
        response.put("timestamp", LocalDateTime.now());
        response.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        response.put("error", "Internal Server Error");
        response.put("message", "Une erreur interne est survenue");
        log.error("Erreur non gérée", ex);

        return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
    }
    // errreur DTO non valide
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(MethodArgumentNotValidException ex) {

        Map<String, Object> response = new HashMap<>();

        List<String> errors = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> error.getDefaultMessage()) // Affiche directement le message d'erreur personnalisé
                .toList();

        response.put("timestamp", LocalDateTime.now());
        response.put("status", HttpStatus.BAD_REQUEST.value());
        response.put("error", "Validation Error");
        response.put("messages", errors);
        response.put("message", String.join(", ", errors)); // Permet de conserver la compatibilité avec data.message

        return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);
    }
}