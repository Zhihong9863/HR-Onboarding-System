package com.hr.employeeservice.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;

import java.io.IOException;
import java.nio.ByteBuffer;

import java.net.URL;
import java.time.Instant;
import java.util.Date;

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

  public String uploadFile(String userId, MultipartFile file) throws IOException {
    String key = "users/" + userId + "/" + file.getOriginalFilename(); // Store by user ID

    s3.putObject(
            PutObjectRequest.builder()
                    .bucket(bucketName)
                    .key(key)
                    .acl("private") // Keep file private
                    .build(),
            software.amazon.awssdk.core.sync.RequestBody.fromBytes(file.getBytes()));

    return "https://" + bucketName + ".s3.amazonaws.com/" + key;
  }

  // ✅ Generate Download Link
  public String generateDownloadUrl(String fileKey) {
    GetUrlRequest request = GetUrlRequest.builder()
            .bucket(bucketName)
            .key(fileKey)
            .build();
    URL url = s3.utilities().getUrl(request);
    return url.toString();
  }
}