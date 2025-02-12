package com.hr.authenticationserver.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class RegistrationEmailMessage {
    private String to;
    private String token;
    private LocalDateTime expirationDate;
    private String registrationLink;
}
