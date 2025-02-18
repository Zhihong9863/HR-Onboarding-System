package com.hr.emailservice.messaging;

import com.hr.emailservice.dto.RejectionEmailMessage;
import com.hr.emailservice.service.EmailService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class RejectionEmailListener {

    private final EmailService emailService;

    public RejectionEmailListener(EmailService emailService) {
        this.emailService = emailService;
    }

    @RabbitListener(queues = "${spring.rabbitmq.rejection.email.queue}")
    public void handleRejectionEmail(RejectionEmailMessage message) {
        emailService.sendEmail(message.getTo(), message.getSubject(), message.getBody());
    }
}