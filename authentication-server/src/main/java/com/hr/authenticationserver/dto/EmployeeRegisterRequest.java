package com.hr.authenticationserver.dto;

import lombok.Data;

@Data
public class EmployeeRegisterRequest {
    private String username;
    private String email;
    private String password;
    private String confirmPassword;
    private String registrationToken; // Registration token sent by HR
}
