package com.mavrista;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class MavristaApplication {
    public static void main(String[] args) {
        SpringApplication.run(MavristaApplication.class, args);
    }
}
