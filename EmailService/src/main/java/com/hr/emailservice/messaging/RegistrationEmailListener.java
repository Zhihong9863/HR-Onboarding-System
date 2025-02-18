package com.hr.emailservice.messaging;

import com.hr.emailservice.dto.RegistrationEmailMessage;
import com.hr.emailservice.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class RegistrationEmailListener {

    private final EmailService emailService;

    public RegistrationEmailListener(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = "${spring.rabbitmq.registration.email.queue}")
    public void handleRegistrationEmail(RegistrationEmailMessage message) {
        String subject = "Your Registration Link";
        String body = "Please click the following link to complete your registration: " + message.getRegistrationLink();
        emailService.sendEmail(message.getTo(), subject, body);
    }
    
}
