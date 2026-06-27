// package com.prochat.service;

// import java.sql.Connection;
// import java.sql.PreparedStatement;
// import java.sql.ResultSet;

// import javax.sql.DataSource;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.stereotype.Service;

// @Service
// public class UserService {

//     @Autowired
//     private DataSource dataSource;

//     public boolean register(String username, String password) {
//         try (Connection conn = dataSource.getConnection()) {

//             String sql = "INSERT INTO users(username,password) VALUES(?,?)";
//             PreparedStatement ps = conn.prepareStatement(sql);

//             ps.setString(1, username);
//             ps.setString(2, password);

//             int rows=ps.executeUpdate();
//             System.out.println("Rows inserted: "+rows);
//             return rows>0;

//         } catch (Exception e) {
//             return false;
//         }
//     }

//     public boolean login(String username, String password) {

//         try (Connection conn = dataSource.getConnection()) {

//             String sql = "SELECT * FROM users WHERE username=? AND password=?";
//             PreparedStatement ps = conn.prepareStatement(sql);

//             ps.setString(1, username);
//             ps.setString(2, password);

//             ResultSet rs = ps.executeQuery();

//             return rs.next();

//         } catch (Exception e) {
//             return false;
//         }
//     }
// }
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

    // REGISTER
    public boolean register(String username, String password) {

        try (Connection conn = dataSource.getConnection()) {

            // STEP 1 → Check if user already exists
            String checkSql = "SELECT * FROM users WHERE username = ?";
            PreparedStatement checkPs = conn.prepareStatement(checkSql);
            checkPs.setString(1, username);

            ResultSet rs = checkPs.executeQuery();

            if (rs.next()) {
                return false; // user already exists
            }

            // STEP 2 → Insert new user
            String insertSql = "INSERT INTO users(username, password, blocked) VALUES(?, ?, false)";
            PreparedStatement insertPs = conn.prepareStatement(insertSql);

            insertPs.setString(1, username);
            insertPs.setString(2, password);

            int rows = insertPs.executeUpdate();

            System.out.println("Rows inserted: " + rows);

            return rows > 0;

        } catch (Exception e) {
            e.printStackTrace(); // VERY IMPORTANT for debugging
            return false;
        }
    }

    // LOGIN
    public boolean login(String username, String password) {

        try (Connection conn = dataSource.getConnection()) {

            String sql = "SELECT * FROM users WHERE username=? AND password=?";
            PreparedStatement ps = conn.prepareStatement(sql);

            ps.setString(1, username);
            ps.setString(2, password);

            ResultSet rs = ps.executeQuery();

            return rs.next();

        } catch (Exception e) {
            e.printStackTrace();
            return false;
        }
    }
}