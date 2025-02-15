package com.hr.employeeservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.AwsCredentialsProvider;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;

import java.io.IOException;
import java.time.Duration;

@Service
public class S3Service {
  private static final Logger logger = LoggerFactory.getLogger(S3Service.class);

  @Value("${cloud.aws.s3.bucket}")
  private String bucketName;

  @Value("${cloud.aws.region.static}")
  private String regionStr;

  private final Region region;
  private final AwsCredentialsProvider credentialsProvider;
  private final S3Client s3;

  public S3Service(@Value("${cloud.aws.credentials.access-key}") String accessKey,
                   @Value("${cloud.aws.credentials.secret-key}") String secretKey,
                   @Value("${cloud.aws.region.static}") String regionStr) {
    this.region = Region.of(regionStr);
    this.credentialsProvider = StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey));
    this.s3 = S3Client.builder()
            .region(this.region)
            .credentialsProvider(this.credentialsProvider)
            .build();
  }

  /**
   * Upload the file to S3 and store it in key: "users/{email}/{originalFileName}"
   * Then return a pre signed URL (valid for 10 minutes) for frontend preview or download
   */
  public String uploadFile(String email, MultipartFile file) throws IOException {

    if (email == null || email.isEmpty()) {
      email = "unknown-" + System.currentTimeMillis();
    }

    String fileName = file.getOriginalFilename();

    String fileKey = "users/" + email + "/" + fileName;

    s3.putObject(
            PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(fileKey)
                    .acl(ObjectCannedACL.PRIVATE)
                    .contentType(file.getContentType())
                    .build(),
            RequestBody.fromBytes(file.getBytes())
    );

    // Return a pre signed URL, valid for 10 minutes by default
    return generateDownloadUrl(fileKey);
  }

  /**
   * Generate pre signed download link, valid for 10 minutes
   */
  public String generateDownloadUrl(String fileKey) {
    logger.info("Generating pre-signed URL for fileKey: {}", fileKey);
    try {
      S3Presigner presigner = S3Presigner.builder()
              .region(region)
              .credentialsProvider(credentialsProvider)
              .build();

      GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
              .signatureDuration(Duration.ofMinutes(10))
              .getObjectRequest(b -> b.bucket(bucketName).key(fileKey))
              .build();

      PresignedGetObjectRequest presignedRequest = presigner.presignGetObject(presignRequest);
      String preSignedUrl = presignedRequest.url().toString();
      logger.info("Generated pre-signed URL: {}", preSignedUrl);
      return preSignedUrl;
    } catch (Exception e) {
      logger.error("Error generating pre-signed URL for fileKey: {}", fileKey, e);
      return "Error generating pre-signed URL: " + e.getMessage();
    }
  }
}
