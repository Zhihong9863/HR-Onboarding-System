package com.hr.applicationservice.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/db")
public class DatabaseController {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/test")
    public String testConnection() {
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
            return "✅ Connected to MySQL successfully!";
        } catch (Exception e) {
            return "❌ Database connection failed: " + e.getMessage();
        }
    }
}