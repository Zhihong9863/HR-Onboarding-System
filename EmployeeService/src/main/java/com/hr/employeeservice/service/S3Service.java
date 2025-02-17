package com.hr.employeeservice.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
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
import java.time.Instant;
import java.util.List;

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
  private final S3Presigner s3Presigner;

  public S3Service(@Value("${cloud.aws.credentials.access-key}") String accessKey,
                   @Value("${cloud.aws.credentials.secret-key}") String secretKey,
                   @Value("${cloud.aws.region.static}") String regionStr) {
    this.region = Region.of(regionStr);
    this.credentialsProvider = StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey));
    this.s3 = S3Client.builder()
            .region(this.region)
            .credentialsProvider(this.credentialsProvider)
            .build();
    this.s3Presigner = S3Presigner.builder()
            .region(this.region)
            .credentialsProvider(this.credentialsProvider)
            .build();
  }

  /**
   * Upload file to S3 temp directory, e.g. "temp/{employeeId}/{filename}".
   * Return a presigned URL for immediate preview.
   */
  public String uploadToTemp(String employeeId, MultipartFile file) throws IOException {
    String fileName = file.getOriginalFilename();
    if (fileName == null || fileName.isEmpty()) {
      fileName = "unnamed-" + System.currentTimeMillis();
    }
    String key = "temp/" + employeeId + "/" + fileName;
    s3.putObject(
            PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .acl(ObjectCannedACL.PRIVATE)
                    .contentType(file.getContentType())
                    .build(),
            RequestBody.fromBytes(file.getBytes())
    );
    return generateDownloadUrl(key);
  }

  /**
   * Upload file directly to final directory, e.g. "final/{employeeId}/{filename}".
   * Return a presigned URL for immediate preview.
   */
  public String uploadFile(String employeeId, MultipartFile file) throws IOException {
    String fileName = file.getOriginalFilename();
    if (fileName == null || fileName.isEmpty()) {
      fileName = "unnamed-" + System.currentTimeMillis();
    }
    String key = "final/" + employeeId + "/" + fileName;
    s3.putObject(
            PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .acl(ObjectCannedACL.PRIVATE)
                    .contentType(file.getContentType())
                    .build(),
            RequestBody.fromBytes(file.getBytes())
    );
    return generateDownloadUrl(key);
  }

  /**
   * Generate a presigned GET URL for the given S3 key, valid for 10 minutes.
   */
  public String generateDownloadUrl(String key) {
    GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
            .signatureDuration(Duration.ofMinutes(10))
            .getObjectRequest(b -> b.bucket(bucketName).key(key))
            .build();
    PresignedGetObjectRequest presigned = s3Presigner.presignGetObject(presignRequest);
    return presigned.url().toString();
  }

  /**
   * Delete a file from S3 by key.
   */
  public void deleteFile(String key) {
    s3.deleteObject(DeleteObjectRequest.builder()
            .bucket(bucketName)
            .key(key)
            .build());
  }

  /**
   * Move file from "temp/{employeeId}/xxx" to "final/{employeeId}/xxx"
   * (Implementation = copy + delete)
   */
  public void moveFile(String fromKey, String toKey) {
    s3.copyObject(CopyObjectRequest.builder()
            .sourceBucket(bucketName)
            .sourceKey(fromKey)
            .destinationBucket(bucketName)
            .destinationKey(toKey)
            .acl(ObjectCannedACL.PRIVATE)
            .build());
    deleteFile(fromKey);
  }

  /**
   * List objects under a given prefix.
   */
  public List<S3Object> listObjects(String prefix) {
    ListObjectsV2Request request = ListObjectsV2Request.builder()
            .bucket(bucketName)
            .prefix(prefix)
            .build();
    ListObjectsV2Response response = s3.listObjectsV2(request);
    return response.contents();
  }

  /**
   * Scheduled task to clean up temp files older than 7 days.
   * Runs every day at 2 AM.
   */
  @Scheduled(cron = "0 0 2 * * ?")
  public void cleanupTempFiles() {
    String prefix = "temp/";
    List<S3Object> objects = listObjects(prefix);
    Instant cutoff = Instant.now().minus(Duration.ofDays(7));
    for (S3Object obj : objects) {
      if (obj.lastModified().isBefore(cutoff)) {
        logger.info("Deleting expired temp file: {}", obj.key());
        deleteFile(obj.key());
      }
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



