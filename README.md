# HR Onboarding System

A comprehensive web-based platform designed to streamline the **new employee onboarding** process. It allows employees to register, submit personal information and documents, and manage housing details; meanwhile, HR can manage employee data, approve/reject onboarding applications, and oversee housing assignments.

- **Tech Stack**:
     - **Frontend**: Vite, React/Redux, Tailwind CSS
     - **Backend**: Java 17, Spring Boot, Spring Cloud (Eureka, API Gateway, OpenFeign), RabbitMQ, AWS Cognito, AWS SES, AWS S3
     - **Databases**: MongoDB Atlas (for EmployeeService), AWS RDS MySQL (for ApplicationService, HousingService, EmailService)
     - **CI/CD**: GitHub Actions
     - **Architecture**: Microservices with Netflix Eureka & Spring Cloud API Gateway
     - **productivity tool**: Jira

---

## 1. Project Overview

This **HR Onboarding System** addresses the needs of both **new employees** and **HR** personnel:

- **Employee Portal**:
    - **Registration & Login**: Users receive a registration token (via email) from HR, register with AWS Cognito, then log in via the system.
    - **Onboarding Application**: Fill out personal info (SSN, address, phone, driver’s license, etc.), upload necessary documents (stored in AWS S3), and track application status (Pending, Approved, Rejected).
    - **Visa Status Management**: For F1/OPT employees, step-by-step document submission and HR approvals.
    - **Housing**: View assigned housing info and submit facility reports.
    - **Profile Management**: Update personal info, emergency contacts, driver’s license, etc.

- **HR Portal**:
    - **Hiring Management**: Generate registration tokens, send them to new hires, and review onboarding applications. Approve or reject applications with feedback.
    - **Employee Profiles**: Search, view, and filter employees; track their onboarding and visa status.
    - **Housing Management**: Manage houses, landlords, occupant lists, and facility reports.
    - **Visa Status Tracking**: Monitor employees’ work authorization statuses and expiration dates.
    - **Home Page**: Dashboard with visa expiration tracking (days left), quick links to pending onboarding applications, etc.

**Key Goals**:
1. A microservices architecture that ensures scalability and maintainability.
2. Secure, role-based access (Employee vs. HR) integrated with AWS Cognito.
3. Synchronous communication via **Spring Cloud OpenFeign** and asynchronous communication via **RabbitMQ**.
4. Automated build and deployment pipeline using **GitHub Actions**.

---

## 2. System Design & Architecture

### 2.1 Microservice Breakdown(General outline for reference)

1. **EmployeeService**
    - **Database**: MongoDB Atlas
    - **Responsibility**: Manages employee profiles, personal documents, and partial onboarding data (e.g., personal info, visa documents).
    - **Key Endpoints**:
        - `GET /employees/{id}`: Fetch employee data
        - `POST /employees`: Create/update employee profile
        - `GET /employees/{id}/documents`: List employee documents
        - `POST /employees/{id}/documents`: Upload a new document (stored in AWS S3)

2. **ApplicationService**
    - **Database**: MySQL on AWS RDS
    - **Responsibility**: Manages the onboarding application workflow (Pending, Approved, Rejected), token generation, and application form details.
    - **Key Endpoints**:
        - `POST /application/submit`: Submit onboarding application
        - `GET /application/{id}`: Retrieve application details
        - `POST /application/review`: HR reviews and approves/rejects

3. **HousingService**
    - **Database**: MySQL on AWS RDS
    - **Responsibility**: Assigns houses to employees, manages landlord data, facility reports, and housing details.
    - **Key Endpoints**:
        - `GET /housing/{houseId}`: Get house info & occupant list
        - `POST /housing`: Create a new house
        - `POST /housing/report`: Create a facility report for a specific house

4. **EmailService**
    - **Database**: MySQL on AWS RDS
    - **Responsibility**: Handles email notifications (using AWS SES), registration token emailing, rejection/approval notifications, etc.
    - **Key Endpoints**:
        - `POST /email/sendToken`: Send registration token email to new hires
        - `POST /email/notifyRejection`: Notify an employee that their application was rejected

### 2.2 Authentication & Authorization

- **AWS Cognito**:
    - Manages user identity, roles (Employee vs. HR), and OAuth2.0 flows.
    - Upon successful login, employees or HR users receive a JWT token, which is validated at the **Spring Cloud API Gateway** layer.

### 2.3 Communication Patterns

- **Spring Cloud API Gateway**:
    - Entry point for all external requests. Routes requests to respective microservices based on path.
    - Integrates with **Netflix Eureka** for service discovery.

- **Netflix Eureka**:
    - Service registry where each microservice registers itself.
    - Allows dynamic discovery and load balancing of service instances.

- **Synchronous Calls**:
    - **Spring Cloud OpenFeign** for direct microservice-to-microservice requests (e.g., `EmployeeService -> ApplicationService` to fetch application status).

- **Asynchronous Calls**:
    - **RabbitMQ** (Docker) for sending messages between services (e.g., `EmailService` receives a message to send an onboarding token or rejection email).
    - This ensures decoupled communication for tasks like email notifications, token generation, etc.

### 2.4 AWS Integrations

1. **AWS S3**:
    - Stores employee-uploaded documents (driver’s license, I-20, visa documents, etc.).
    - Microservices handle pre-signed URL generation for secure upload/download.
    - Documents are initially uploaded to a temporary S3 bucket using pre-signed URLs—this bucket serves as a staging area where files are held for up to 7 days for validation and review. After approval by HR, the files are automatically migrated to a permanent S3 bucket to ensure long-term storage and compliance.

2. **AWS SES**:
    - Sends automated emails (registration token, onboarding rejection, visa status reminders).

3. **AWS RDS**:
    - MySQL databases for `ApplicationService`, `HousingService`, and `EmailService`.

4. **MongoDB Atlas**:
    - Non-relational database for `EmployeeService` (stores flexible employee profile data).

---

## 3. Database Design and System design Images

### 3.1 MongoDB (EmployeeService)

**Employee (MongoDB)**

![employee](https://github.com/user-attachments/assets/4e650f4d-627c-4595-9241-0e534cc38c2d)

### 3.2 MySQL (AWS RDS)

![mysql_table](https://github.com/user-attachments/assets/00e08e0b-41dc-4a5e-839c-0b5a3bb974d9)

### 3.3 System Design

![system design diagram](https://github.com/user-attachments/assets/bc463c63-0d47-4179-ab8b-026bd0729655)

---

## 4. Key Functionalities

1. **Employee**:
    - **Registration**:
        - HR generates a token → Email is sent → Employee registers using that token → AWS Cognito user is created.
        - Automatically assigned to a house.
    - **Onboarding**:
        - Fill out personal info, upload documents to S3, and submit.
        - Track application status (Pending, Approved, Rejected).
    - **Visa Status Management** (if applicable):
        - Upload sequential visa documents (OPT Receipt, EAD, I-983, etc.), wait for HR approval at each step.
    - **Housing**:
        - View assigned house, roommates, landlord info, submit facility reports.
    - **Profile**:
        - View/update personal info, contact details, driver’s license, etc.

2. **HR**:
    - **Hiring Management**:
        - Generate registration tokens and send to prospective employees.
        - Review onboarding applications; approve or reject with feedback.
    - **Employee Profiles**:
        - Search, filter, and view employee data, including visa info.
    - **Visa Status Management**:
        - Approve or reject each visa document step (OPT, I-983, etc.).
    - **Housing Management**:
        - Add or remove houses, assign employees, manage facility issues, landlord info.
    - **Dashboard**:
        - Monitor visa expirations, see pending applications, and check facility reports.

---

## 5. Project Structure & Modules

Although the project is split into multiple microservices (each in its own repo), the high-level structure for each service typically follows:

- **`src/main/java/.../config`**: Spring Boot configuration, e.g., `SwaggerConfig`, `SecurityConfig`, `RabbitMQConfig`.
- **`src/main/java/.../controller`**: REST controllers for each resource (e.g., `EmployeeController`, `ApplicationController`).
- **`src/main/java/.../service`**: Business logic interfaces & implementations.
- **`src/main/java/.../repository`** (or **`dao`**): JPA or Mongo Repositories for data access.
- **`src/main/resources`**: `application.yml` or `application.properties` plus other resource files.

**Microservice Repos**:
1. `employee-service/`
2. `application-service/`
3. `housing-service/`
4. `email-service/`
5. `auth-service/` (Not participating in microservices)
6. `gateway/`
7. `discovery-server/`

---

## 6. Installation & Setup

### 6.1 Prerequisites

- **Java 17** (or higher)
- **Maven** (for building each microservice)
- **Docker** (optional, if using Docker Compose for RabbitMQ, or containerizing services)
- **MongoDB Atlas** account & cluster (for EmployeeService)
- **AWS RDS** MySQL instance (for other microservices)
- **AWS Cognito** user pool (for authentication)
- **AWS S3** & **AWS SES** access (for document storage & email)

### 6.2 Steps

1. **Clone Repositories**  
   Each microservice is in its own GitHub repo. Clone them all into a single parent folder, or manage them separately.

2. **Configure Environment**
    - In each microservice’s `application.yml` (or `.properties`), set the relevant DB connection strings:
      ```yaml
      spring:
        datasource:
          url: jdbc:mysql://your-rds-endpoint:3306/your_db
          username: your_rds_username
          password: your_rds_password
      ```
    - For `EmployeeService`, configure the MongoDB Atlas URI:
      ```yaml
      spring:
        data:
          mongodb:
            uri: mongodb+srv://<user>:<pass>@<cluster-url>/<db>?retryWrites=true&w=majority
      ```
    - Provide AWS credentials or use IAM roles for S3 and SES access.
    - Provide AWS Cognito user pool ID, client ID, etc., if you are integrating Cognito directly in a microservice or using AWS Gateway with Cognito.

3. **Build & Test**
    - Navigate into each microservice folder and run:
      ```bash
      mvn clean install
      mvn test
      ```
    - Ensure that **JUnit** tests pass with at least 30% coverage (as per requirements).

4. **Run Services**
    - Start the Eureka Server:
      ```bash
      cd eureka-server
      mvn spring-boot:run
      ```
    - Start the API Gateway:
      ```bash
      cd api-gateway
      mvn spring-boot:run
      ```
    - Start each microservice (EmployeeService, ApplicationService, HousingService, EmailService) similarly.
    - If using Docker Compose for RabbitMQ:
      ```bash
      docker-compose up -d
      ```
5. **Access the System**
    - The API Gateway typically listens on port `8080` (configurable).
    - Example endpoints:
        - `http://localhost:8080/employee-service/employees`
        - `http://localhost:8080/application-service/applications`
    - Access the **Eureka dashboard** at `http://localhost:8761`.

---

## 7. Progressive Development Approach

To build this system step by step:

1. **Initialize Repos & Setup CI/CD**
    - Create private GitHub organization, add repos for each microservice.
    - Configure **GitHub Actions** to build & test on each push.

2. **Create Eureka & API Gateway**
    - Set up a basic Eureka server for service discovery.
    - Implement Spring Cloud API Gateway to route requests.

3. **Implement EmployeeService** (MongoDB)
    - Define domain model for employees in MongoDB.
    - Expose REST endpoints for creating/updating/fetching employee data.
    - Integrate AWS S3 for file uploads (driver’s license, visa docs, etc.).

4. **Implement ApplicationService** (MySQL)
    - Manage onboarding forms, statuses, and registration tokens.
    - Integrate with EmailService to send tokens.

5. **Implement HousingService** (MySQL)
    - Create House, Landlord, FacilityReport tables.
    - Provide endpoints for assigning employees to houses, creating facility reports.

6. **Implement EmailService** (MySQL + AWS SES)
    - Listen for RabbitMQ messages (e.g., “send registration token”, “notify rejection”).
    - Send actual emails via AWS SES.

7. **Integrate AWS Cognito**
    - Configure Cognito user pool for user authentication.
    - Ensure API Gateway or microservices validate JWT tokens.

8. **Add RabbitMQ**
    - Dockerize or use a cloud-based RabbitMQ.
    - Send asynchronous messages for email notifications or token generation.

9. **Testing & Hardening**
    - Write **JUnit** tests for each layer (controller, service, repository).
    - Achieve at least 30% coverage with Jacoco.

10. **Deployment**
    - Containerize microservices (optional) or deploy on AWS ECS/Fargate.
    - Use environment variables or AWS Parameter Store for secrets.

---

## 8. Future Enhancements

- **Additional Microservices**: For analytics, reporting, or compliance tracking.
- **Advanced Monitoring**: Use AWS CloudWatch or ELK stack for logs and metrics.
- **Additional Roles**: Add finer-grained roles beyond just “Employee” and “HR”.
- **Multi-tenant Support**: If the system is used by multiple companies.

---

## 9. Conclusion

This **HR Onboarding System** provides a **scalable**, **secure**, and **microservices-based** approach to employee onboarding. By leveraging **AWS Cognito**, **AWS S3**, **AWS SES**, **RabbitMQ**, and **Spring Cloud**, it ensures a decoupled architecture that can handle document storage, asynchronous notifications, and real-time status tracking.

**Key Takeaways**:
- **Microservices** enable independent development, testing, and deployment.
- **AWS Integration** (Cognito, S3, SES, RDS) provides a robust, cloud-native solution.
- **MongoDB Atlas + AWS RDS** combination covers both flexible and relational data needs.
- **CI/CD with GitHub Actions** ensures a reliable, automated pipeline.

## 10. Project Operation Status Images

### Welcome Page:
![welcome_page](https://github.com/user-attachments/assets/8c6421ba-8015-4f54-ab26-4982e142cd85)

### Register Page:
![register_page](https://github.com/user-attachments/assets/6e139b8a-50b1-47fc-985e-8c382128cc9b)

### Login Page:
![login_page](https://github.com/user-attachments/assets/caf17d4c-7537-404d-9121-ff30b25af8cb)

### Application Pages:
![onBoarding_application_1](https://github.com/user-attachments/assets/a54e7ed9-0ac9-489c-ad8d-65f9a19bf5a5)
![application_2](https://github.com/user-attachments/assets/d00a9bb7-8a1f-4f5f-b43c-bd5fde88a7fc)
![application_3](https://github.com/user-attachments/assets/a3a9e762-e26b-4afe-936a-7d13205d08b7)
![onBoarding_application_5](https://github.com/user-attachments/assets/cc6380ba-4dd2-46bd-bc29-84aa6f5fc3f6)

### onBoarding Document Page:
![onBarding_document](https://github.com/user-attachments/assets/c5af8ff2-e0fe-4c4e-be2c-8976e0e67da5)

### onBoarding Pages:
![onBoarding_pending](https://github.com/user-attachments/assets/fdd02a78-7254-4daa-b7f1-d62fa2b1c33c)
![onBoarding_reject](https://github.com/user-attachments/assets/35a5426c-339c-484d-8fd2-1b10a7afe12c)

### Home Page:
![homepage_employee](https://github.com/user-attachments/assets/d8344ea1-d15e-49b3-aca5-53aeb078ba50)

### Profile Pages:
![profile_page](https://github.com/user-attachments/assets/2caabfa4-8930-4e39-97c5-414bbd2176c5)
![profile_page_2](https://github.com/user-attachments/assets/804f323b-2e53-4b27-b97a-6787b516527a)

### Visa Management Pages:
![visa_manage_1](https://github.com/user-attachments/assets/d675211f-492f-4f88-8e45-8a9f1f8cdbdb)
![visa_management_2](https://github.com/user-attachments/assets/9326c823-301a-4e2e-a09f-eda42c3ac905)

### Housing Pages:
![housing](https://github.com/user-attachments/assets/096e4d0b-d24b-4eba-bbec-1879bdb28cb6)
![housing_2](https://github.com/user-attachments/assets/96ca3ea9-9c03-4671-9e58-560660ca8058)
![housing_2](https://github.com/user-attachments/assets/416a3e6b-46bb-4083-91ac-b37d02e6a02c)

### HR Home Page:
![HR_home_page](https://github.com/user-attachments/assets/7ece2214-7d9e-4caf-a229-e74d8473e02c)

### HR Hiring Page:
![hiring_page](https://github.com/user-attachments/assets/082e757d-8266-441e-94db-7d4cc2e44bc4)

### HR Hiring Application View Pages:
![hr_application_view](https://github.com/user-attachments/assets/55f44765-4525-4eff-b00a-52016e8df9ce)
![hr_approve](https://github.com/user-attachments/assets/61bd2d58-66d2-4c7b-bfa0-cad694ce0678)
![hr_reject](https://github.com/user-attachments/assets/4f027af0-d56f-4b16-8eaf-b554cb0e6dc6)

### HR Employee Profile Page:
![employee_profile](https://github.com/user-attachments/assets/6ca51667-7811-4303-b7fd-07854306e7d8)

### HR Housing Pages:
![hr_housing](https://github.com/user-attachments/assets/88cd6820-b967-4c7a-928a-d5eb444a632d)
![hr_housing_add_house](https://github.com/user-attachments/assets/a102f2ae-225f-4d24-b57f-3d96cbd5a962)
![hr_housing_add_landlord](https://github.com/user-attachments/assets/19ad960a-bf0d-4a59-b0cf-f5253bed4369)
![hr_housing_edit_status](https://github.com/user-attachments/assets/b3de3f3c-cfc0-44a9-a8c2-a57b27153154)
![hr_housing_facility_details](https://github.com/user-attachments/assets/726005e4-65a8-4c33-80ca-c35845c7e38f)

### MySQL(AWS RDS):
![aws_rds](https://github.com/user-attachments/assets/678e3b9d-0637-4307-a724-6b398c358693)
![mysql_user](https://github.com/user-attachments/assets/f8e515e0-eb8e-42c6-9c9b-d0b956ae45c9)
![mysql_role](https://github.com/user-attachments/assets/16e2f2d3-9e4f-4bb3-abf6-a833452c7fe4)
![mysql_user_role](https://github.com/user-attachments/assets/eff9470c-f08d-409d-858c-45d8ff639022)
![registration_token](https://github.com/user-attachments/assets/bb2316c4-7775-4c94-a1bf-72111adec1a0)
![application_workflow](https://github.com/user-attachments/assets/74cae0df-543b-438e-b16f-fd08f08a484b)
![digital_document](https://github.com/user-attachments/assets/35e02048-dd52-461e-91e4-47143e36b14e)
![facility](https://github.com/user-attachments/assets/eba2c9fc-704a-4bb4-ac00-7dd9568320f3)
![facility_report](https://github.com/user-attachments/assets/9e109ea2-cc91-4085-aa82-0cda54c9a896)
![facility_report_details](https://github.com/user-attachments/assets/00e74151-9b9f-4455-a5a9-679c04e590d2)
![house](https://github.com/user-attachments/assets/1af61245-473e-44fe-bb92-050b1d993587)
![lanlord](https://github.com/user-attachments/assets/0806451f-614b-4852-af55-c9e0437576fb)

### MongoDB Atlas:
![mongodb_employee_1](https://github.com/user-attachments/assets/f4e43531-aff9-4953-935d-bc0fa2d66db9)
![mongodb_employee_2](https://github.com/user-attachments/assets/39a26681-6b44-40a3-b8a6-71021fbeef26)

### AWS Cognito Service:
![jwt_io](https://github.com/user-attachments/assets/b23a2dc9-608a-4bbd-bbaf-28ae796c3def)
![aws_cognito_setup](https://github.com/user-attachments/assets/bc3d988a-768e-4468-8452-6a573376c16a)
![aws_cognito_employee](https://github.com/user-attachments/assets/23464c9b-525b-401e-a62e-0a9e9706540c)
![aws_cognito_employee_1](https://github.com/user-attachments/assets/b9fa43bf-9784-4eed-82d0-11f43f37e23f)
![aws_cognito_HR](https://github.com/user-attachments/assets/dbf93bdb-9771-4b83-8188-5d6eef46fba0)

### AWS S3 Service:
![specific_details_aws_bucket](https://github.com/user-attachments/assets/8a4622d1-6465-464f-a728-aa6bc2619396)
![aws_temp_bucket](https://github.com/user-attachments/assets/f7d81921-1f86-47e9-961b-a1cc35d7ea92)
![aws_final_bucket](https://github.com/user-attachments/assets/d9a6c143-120b-42bf-a40f-ead785e31580)

### AWS SES Service:
![aws_ses](https://github.com/user-attachments/assets/e2b75fba-cfba-46f8-be93-d879479b88ec)
![aws_ses_cloudwatch](https://github.com/user-attachments/assets/3078e417-fe43-4d20-a20e-b2376ec8f8c7)
![email_generate_token](https://github.com/user-attachments/assets/c17d4b78-55a1-4971-a32f-b4b06b87e332)
![hr_approve_email](https://github.com/user-attachments/assets/6f7e5082-053f-4683-9c2d-f00c19d4a429)
![hr_reject_email](https://github.com/user-attachments/assets/2dce3bcf-b136-4a03-88e4-4763cb168e2d)

### MicroService:
![microservice_eureka](https://github.com/user-attachments/assets/68ada2b3-c35a-4d0b-a4c6-f8c3c40dbe62)

### RabbitMQ && Docker:
![rabbit_mq_backend](https://github.com/user-attachments/assets/94ee002f-2529-4dd9-8f5d-b802d0231ef6)
![rabbit_mq_docker](https://github.com/user-attachments/assets/f672a4a1-617c-4088-b3bf-2faa794ac00c)
![rabbitmq_overview](https://github.com/user-attachments/assets/fa955751-96c1-4567-bba0-dae08da9a4d9)
![rabbit_mq_operation](https://github.com/user-attachments/assets/a7af0335-bce5-4b18-987e-65497cad178f)

### Junit Test Sample:
![junit](https://github.com/user-attachments/assets/bc3ed7c2-dc9f-48ab-8655-4c534ea59ccf)
![junit_testing_github](https://github.com/user-attachments/assets/1b0856b4-dba4-40f7-b617-a3f684ae85f9)
