package com.hr.authenticationserver.messaging;

import com.hr.authenticationserver.dto.RegistrationEmailMessage;
import com.hr.authenticationserver.dto.RejectionEmailMessage;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class EmailNotificationPublisher {

    private final RabbitTemplate rabbitTemplate;

    @Value("${spring.rabbitmq.registration.email.queue}")
    private String registrationEmailQueue;

    @Value("${spring.rabbitmq.rejection.email.queue}")
    private String rejectionEmailQueue;

    public EmailNotificationPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publishRegistrationEmail(RegistrationEmailMessage message) {
        rabbitTemplate.convertAndSend(registrationEmailQueue, message);
    }
    public void publishRejectionEmail(RejectionEmailMessage message) {
        rabbitTemplate.convertAndSend(rejectionEmailQueue, message);
    }
}
