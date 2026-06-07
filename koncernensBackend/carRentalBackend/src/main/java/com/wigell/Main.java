package com.wigell;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootApplication
public class Main {
    public static void main(String[] args) {
        //BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        //System.out.println(encoder.encode("User"));
        SpringApplication.run(Main.class, args);
    }

    //@Bean
    //public CommandLineRunner run(PasswordEncoder passwordEncoder) {
    //    return args -> {
    //        System.out.println("USER password hash: " + passwordEncoder.encode("user"));

   //     };
   // }
}

