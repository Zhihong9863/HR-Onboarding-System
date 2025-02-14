package com.hr.employeeservice.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.IOException;

@Service
public class S3Service {
  private final S3Client s3;

  @Value("${cloud.aws.s3.bucket}")
  private String bucketName;

  public S3Service(@Value("${cloud.aws.credentials.access-key}") String accessKey,
                   @Value("${cloud.aws.credentials.secret-key}") String secretKey,
                   @Value("${cloud.aws.region.static}") String region) {
    this.s3 = S3Client.builder()
            .region(Region.of(region))
            .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey)))
            .build();
  }

  public String uploadFile(String key, MultipartFile file) throws IOException {
    s3.putObject(PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .build(),
            RequestBody.fromBytes(file.getBytes()));
    // Return a publicly accessible URL, ensuring that the bucket name is only the actual bucket name (e.g. "hr on boarding files"), not in ARN format
    return "https://" + bucketName + ".s3.amazonaws.com/" + key;
  }
}
