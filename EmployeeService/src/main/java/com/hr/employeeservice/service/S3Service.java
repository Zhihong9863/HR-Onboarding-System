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

import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;

import java.time.Duration;

import java.io.IOException;
import java.nio.ByteBuffer;

import java.net.URL;
import java.time.Instant;
import java.util.Date;

@Service
public class S3Service {
  private final S3Client s3;
  private static final Logger logger = LoggerFactory.getLogger(S3Service.class);

  @Value("${cloud.aws.s3.bucket}")
  private String bucketName;
  private final Region region = Region.US_EAST_2;

  private final AwsCredentialsProvider credentialsProvider;

  public S3Service(@Value("${cloud.aws.credentials.access-key}") String accessKey,
                   @Value("${cloud.aws.credentials.secret-key}") String secretKey,
                   @Value("${cloud.aws.region.static}") String region) {
    this.credentialsProvider = StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey));
    this.s3 = S3Client.builder()
            .region(Region.of(region))
            .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey)))
            .build();
  }

  public String uploadFile(String userId, MultipartFile file) throws IOException {
    // Ensure correct file name extraction
    String fileName = file.getOriginalFilename();

    // Prevent duplicate folder creation: Store under users/{userId}/
    String fileKey = "users/" + userId + "/" + fileName;

    // Upload file to S3
    s3.putObject(
            PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(fileKey) // Ensure proper path
                    .acl(ObjectCannedACL.PRIVATE) // Keep file private
                    .contentType(file.getContentType()) // Preserve file type
                    .build(),
            RequestBody.fromBytes(file.getBytes())
    );

    // Generate correct file URL
    return "https://" + bucketName + ".s3." + "us-east-2" + ".amazonaws.com/" + fileKey;
  }

  // ✅ Generate Download Link
  public String generateDownloadUrl(String fileKey) {
    logger.info("Generating pre-signed URL for fileKey: {}", fileKey);
    try {
      // Create a presigner with explicit credentials
      S3Presigner presigner = S3Presigner.builder()
              .region(region)
              .credentialsProvider(credentialsProvider) //
              .build();

      GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
              .signatureDuration(Duration.ofMinutes(10)) // Set expiry time for link
              .getObjectRequest(b -> b.bucket(bucketName).key(fileKey))
              .build();

      PresignedGetObjectRequest presignedRequest = presigner.presignGetObject(presignRequest);

      String preSignedUrl = presignedRequest.url().toString();
      logger.info("Generated pre-signed URL: {}", preSignedUrl);

      return preSignedUrl; // Returns the secure pre-signed URL
    } catch (Exception e) {
      logger.error("Error generating pre-signed URL for fileKey: {}", fileKey, e);
      return "Error generating pre-signed URL: " + e.getMessage();
    }
  }

  public String uploadVisaFile(String userId, MultipartFile file, String documentType) throws IOException {
    // Ensure correct file name extraction
    String fileName = file.getOriginalFilename();

    // Prevent duplicate folder creation: Store under users/{userId}/
    String fileKey = "visa-documents/" + userId + "/" + documentType + "/" + fileName;

    // Upload file to S3
    s3.putObject(
            PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(fileKey) // Ensure proper path
                    .acl(ObjectCannedACL.PRIVATE) // Keep file private
                    .contentType(file.getContentType()) // Preserve file type
                    .build(),
            RequestBody.fromBytes(file.getBytes())
    );

    // Generate correct file URL
    return "https://" + bucketName + ".s3." + "us-east-2" + ".amazonaws.com/" + fileKey;
  }
}