package com.hr.emailservice.controller;

import com.hr.emailservice.dto.EmailRequest;
import com.hr.emailservice.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/email")
@RequiredArgsConstructor
public class EmailController {

    private final EmailService emailService;

//    @PostMapping("/send")
//    public String sendEmail(@RequestBody EmailRequest emailRequest) {
//        emailService.sendEmail(emailRequest.getFrom(), emailRequest.getSubject(), emailRequest.getBody());
//        return "Email sent successfully";
//    }


}
