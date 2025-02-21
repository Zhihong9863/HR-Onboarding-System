# HR Onboarding System

A comprehensive web-based platform designed to streamline the **new employee onboarding** process. It allows employees to register, submit personal information and documents, and manage housing details; meanwhile, HR can manage employee data, approve/reject onboarding applications, and oversee housing assignments.

> **Tech Stack**:
> - **Frontend**: Vite, React/Redux, Tailwind CSS
> - **Backend**: Java 17, Spring Boot, Spring Cloud (Eureka, API Gateway, OpenFeign), RabbitMQ, AWS Cognito, AWS SES, AWS S3
> - **Databases**: MongoDB Atlas (for EmployeeService), AWS RDS MySQL (for ApplicationService, HousingService, EmailService)
> - **CI/CD**: GitHub Actions
> - **Architecture**: Microservices with Netflix Eureka & Spring Cloud API Gateway
> - **productivity tool**: Jira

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

![employee.jpg](../picture/employee.jpg)

### 3.2 MySQL (AWS RDS)

![mysql_table.png](../picture/mysql_table.png)

### 3.3 System Design

![system design diagram.png](../picture/system%20design%20diagram.png)![mysql_table.png](../picture/mysql_table.png)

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
6. `api-gateway/`
7. `eureka-server/`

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

**Welcome Page**:
![welcome_page.jpg](../picture/welcome_page.jpg)

**Register Page**:
![register_page.jpg](../picture/register_page.jpg)

**Login Page**:
![login_page.jpg](../picture/login_page.jpg)

**Application Pages**:
![onBoarding_application_1.png](../picture/onBoarding_application_1.png)![onBoarding_application_1.jpg](../picture/onBoarding_application_1.jpg)
![application_2.jpg](../picture/application_2.jpg)
![application_3.jpg](../picture/application_3.jpg)
![onBoarding_application_5.jpg](../picture/onBoarding_application_5.jpg)

**onBoarding Document Page**:
![onBarding_document.jpg](../picture/onBarding_document.jpg)

**onBoarding Pages**:
![onBoarding_pending.jpg](../picture/onBoarding_pending.jpg)
![onBoarding_reject.jpg](../picture/onBoarding_reject.jpg)

**Home Page**:
![homepage_employee.jpg](../picture/homepage_employee.jpg)

**Profile Pages**:
![profile_page.jpg](../picture/profile_page.jpg)
![profile_page_2.jpg](../picture/profile_page_2.jpg)

**Visa Management Pages**:
![visa_manage_1.png](../picture/visa_manage_1.png)
![visa_management_2.png](../picture/visa_management_2.png)

**Housing Pages**:
![housing.jpg](../picture/housing.jpg)
![housing_2.jpg](../picture/housing_2.jpg)
![housing_2.png](../picture/housing_2.png)

**HR Home Page**:
![HR_home_page.jpg](../picture/HR_home_page.jpg)

**HR Hiring Page**:
![hiring_page.jpg](../picture/hiring_page.jpg)

**HR Hiring Application View Pages**:
![hr_application_view.jpg](../picture/hr_application_view.jpg)
![hr_approve.jpg](../picture/hr_approve.jpg)
![hr_reject.jpg](../picture/hr_reject.jpg)

**HR Employee Profile Page**:
![employee_profile.jpg](../picture/employee_profile.jpg)

**HR Housing Pages**:
![hr_housing.jpg](../picture/hr_housing.jpg)
![hr_housing_add_house.jpg](../picture/hr_housing_add_house.jpg)
![hr_housing_add_landlord.jpg](../picture/hr_housing_add_landlord.jpg)
![hr_housing_edit_status.jpg](../picture/hr_housing_edit_status.jpg)
![hr_housing_facility_details.jpg](../picture/hr_housing_facility_details.jpg)

**MySQL(AWS RDS)**:
![aws_rds.jpg](../picture/aws_rds.jpg)
![mysql_user.jpg](../picture/mysql_user.jpg)
![mysql_role.jpg](../picture/mysql_role.jpg)
![mysql_user_role.jpg](../picture/mysql_user_role.jpg)
![registration_token.jpg](../picture/registration_token.jpg)
![application_workflow.jpg](../picture/application_workflow.jpg)
![digital_document.jpg](../picture/digital_document.jpg)
![facility.jpg](../picture/facility.jpg)
![facility_report.jpg](../picture/facility_report.jpg)
![facility_report_details.jpg](../picture/facility_report_details.jpg)
![house.jpg](../picture/house.jpg)
![lanlord.jpg](../picture/lanlord.jpg)

**MongoDB Atlas**:
![mongodb_employee_1.jpg](../picture/mongodb_employee_1.jpg)
![mongodb_employee_2.jpg](../picture/mongodb_employee_2.jpg)

**AWS Cognito Service**:
![jwt_io.jpg](../picture/jwt_io.jpg)
![aws_cognito_setup.jpg](../picture/aws_cognito_setup.jpg)
![aws_cognito_employee.jpg](../picture/aws_cognito_employee.jpg)
![aws_cognito_employee_1.jpg](../picture/aws_cognito_employee_1.jpg)
![aws_cognito_HR.jpg](../picture/aws_cognito_HR.jpg)

**AWS S3 Service**:
![aws_temp_bucket.jpg](../picture/aws_temp_bucket.jpg)
![aws_final_bucket.jpg](../picture/aws_final_bucket.jpg)

**AWS SES Service**:
![aws_ses.jpg](../picture/aws_ses.jpg)
![aws_ses_cloudwatch.jpg](../picture/aws_ses_cloudwatch.jpg)
![email_generate_token.jpg](../picture/email_generate_token.jpg)
![hr_approve_email.jpg](../picture/hr_approve_email.jpg)
![hr_reject_email.jpg](../picture/hr_reject_email.jpg)

**AWS S3 Service**:
![aws_temp_bucket.jpg](../picture/aws_temp_bucket.jpg)
![aws_final_bucket.jpg](../picture/aws_final_bucket.jpg)
![specific_details_aws_bucket.jpg](../picture/specific_details_aws_bucket.jpg)

**MicroService**:
![microservice_eureka.jpg](../picture/microservice_eureka.jpg)

**RabbitMQ && Docker**:
![rabbit_mq_backend.jpg](../picture/rabbit_mq_backend.jpg)
![rabbit_mq_docker.jpg](../picture/rabbit_mq_docker.jpg)
![rabbitmq_overview.jpg](../picture/rabbitmq_overview.jpg)
![rabbit_mq_operation.jpg](../picture/rabbit_mq_operation.jpg)

**Junit Test Sample**:
![junit.jpg](../picture/junit.jpg)
![junit_testing_github.jpg](../picture/junit_testing_github.jpg)