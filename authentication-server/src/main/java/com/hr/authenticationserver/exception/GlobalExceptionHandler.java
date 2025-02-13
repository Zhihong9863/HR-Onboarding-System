package com.hr.authenticationserver.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Object> handleRuntimeException(RuntimeException ex) {
        String errorMessage = ex.getMessage();
        HttpStatus status = HttpStatus.BAD_REQUEST;

        if (errorMessage != null) {
            if (errorMessage.toLowerCase().contains("login failed")) {
                status = HttpStatus.UNAUTHORIZED;
            } else if (errorMessage.toLowerCase().contains("not found")) {
                status = HttpStatus.NOT_FOUND;
            }
            // Other judgments can be added as needed
        }
        return new ResponseEntity<>(errorMessage, status);
    }

    // If there are other specific exceptions, they can also be handled separately
}
