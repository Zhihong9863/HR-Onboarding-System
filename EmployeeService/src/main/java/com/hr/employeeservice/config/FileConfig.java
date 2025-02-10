package com.hr.employeeservice.config;

import com.amazonaws.auth.AWSStaticCredentialsProvider;
import com.amazonaws.auth.BasicAWSCredentials;
import com.amazonaws.regions.Regions;
import com.amazonaws.services.s3.AmazonS3;
import com.amazonaws.services.s3.AmazonS3ClientBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class FileConfig {
    @Bean
    public AmazonS3 amazonS3() {
        return AmazonS3ClientBuilder.standard()
                .withRegion(Regions.US_EAST_2) // Replace with your region
                .withCredentials(new AWSStaticCredentialsProvider(
                        new BasicAWSCredentials("AKIAWX2IFI6XDUFJRNHY", "eifYhAX1nd6l53rDds5hrwc0WCSjF1gEzpY4ipOD")
                ))
                .build();
    }
}