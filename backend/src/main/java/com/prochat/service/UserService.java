package com.prochat.service;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private DataSource dataSource;

    public boolean register(String username, String password) {
        try (Connection conn = dataSource.getConnection()) {

            String sql = "INSERT INTO users(username,password) VALUES(?,?)";
            PreparedStatement ps = conn.prepareStatement(sql);

            ps.setString(1, username);
            ps.setString(2, password);

            int rows=ps.executeUpdate();
            System.out.println("Rows inserted: "+rows);
            return rows>0;

        } catch (Exception e) {
            return false;
        }
    }

    public boolean login(String username, String password) {

        try (Connection conn = dataSource.getConnection()) {

            String sql = "SELECT * FROM users WHERE username=? AND password=?";
            PreparedStatement ps = conn.prepareStatement(sql);

            ps.setString(1, username);
            ps.setString(2, password);

            ResultSet rs = ps.executeQuery();

            return rs.next();

        } catch (Exception e) {
            return false;
        }
    }
}