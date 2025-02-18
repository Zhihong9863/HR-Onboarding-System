package com.hr.emailservice.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hr.emailservice.dto.RejectionEmailMessage;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.rabbit.config.SimpleRabbitListenerContainerFactory;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.amqp.support.converter.DefaultClassMapper;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.HashMap;
import java.util.Map;

@Configuration
public class RabbitMQConfig {

    @Value("${spring.rabbitmq.registration.email.queue}")
    private String queueName;

    @Bean
    public Queue registrationEmailQueue() {
        return new Queue(queueName, true);
    }

    // Customize Jackson2JsonMessage Converter and set up ClassMapper
    @Bean
    public Jackson2JsonMessageConverter jsonMessageConverter(ObjectMapper objectMapper) {
        Jackson2JsonMessageConverter converter = new Jackson2JsonMessageConverter(objectMapper);

        DefaultClassMapper classMapper = new DefaultClassMapper();

        // Establish type mapping: Map the sender's fully qualified class name to the local receiver's DTO class
        Map<String, Class<?>> idClassMapping = new HashMap<>();
        idClassMapping.put("com.hr.authenticationserver.dto.RegistrationEmailMessage",
                com.hr.emailservice.dto.RegistrationEmailMessage.class);
        idClassMapping.put("com.hr.authenticationserver.dto.RejectionEmailMessage", RejectionEmailMessage.class);
        classMapper.setIdClassMapping(idClassMapping);
        classMapper.setTrustedPackages("*");

        converter.setClassMapper(classMapper);
        return converter;
    }

    // Configure RabbitListenerContainerFactory to use Jackson2JsonMessage Converter
    @Bean
    public SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(
            ConnectionFactory connectionFactory,
            Jackson2JsonMessageConverter jsonMessageConverter) {
        SimpleRabbitListenerContainerFactory factory = new SimpleRabbitListenerContainerFactory();
        factory.setConnectionFactory(connectionFactory);
        factory.setMessageConverter(jsonMessageConverter);
        return factory;
    }

    @Value("${spring.rabbitmq.rejection.email.queue}")
    private String rejectionQueueName;

    @Bean
    public Queue rejectionEmailQueue() {
        return new Queue(rejectionQueueName, true);
    }

}
