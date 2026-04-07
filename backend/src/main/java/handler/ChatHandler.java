// package com.prochat.handler;

// import java.util.HashMap;
// import java.util.HashSet;
// import java.util.Map;
// import java.util.Set;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.stereotype.Component;
// import org.springframework.web.socket.CloseStatus;
// import org.springframework.web.socket.TextMessage;
// import org.springframework.web.socket.WebSocketSession;
// import org.springframework.web.socket.handler.TextWebSocketHandler;

// import com.prochat.service.OllamaService;

// @Component
// public class ChatHandler extends TextWebSocketHandler {

    
//     @Autowired
// private OllamaService ollamaService;

//     private static Set<WebSocketSession> sessions = new HashSet<>();
//     private static Map<WebSocketSession, String> userMap = new HashMap<>();

//     @Override
//     public void afterConnectionEstablished(WebSocketSession session) {
//         sessions.add(session);
//     }

//     @Override
//     protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {

//         String payload = message.getPayload();

//         // ✅ AI MODE handling (Ollama)
        
       
// if (payload.startsWith("AI|")) {

//     String[] parts = payload.split("\\|", 3);
//     String question = parts[2];

//     String aiReply;
//     try {
//         aiReply = ollamaService.askAI(question);
//     } catch (Exception e) {
//         aiReply = "Local AI is not responding.";
//     }

//     broadcast("CASUAL|AI|🤖 " + aiReply);
//     return;
// }

//         // ✅ JOIN message
//         if (payload.startsWith("JOIN:")) {
//             String username = payload.substring(5);
//             userMap.put(session, username);

//             broadcast("SYSTEM|🔵 " + username + " joined the chat");
//             broadcastUsers();
//             return;
//         }

//         // ✅ Normal chat message: MODE|username|message
//         broadcast(payload);
//     }

//     @Override
//     public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {

//         String username = userMap.get(session);

//         sessions.remove(session);
//         userMap.remove(session);

//         if (username != null) {
//             try {
//                 broadcast("SYSTEM|🔴 " + username + " left the chat");
//                 broadcastUsers();
//             } catch (Exception ignored) {}
//         }
//     }

//     private void broadcast(String msg) throws Exception {
//         for (WebSocketSession s : sessions) {
//             s.sendMessage(new TextMessage(msg));
//         }
//     }

//     private void broadcastUsers() throws Exception {
//         String users = "USERS:" + String.join(",", userMap.values());
//         for (WebSocketSession s : sessions) {
//             s.sendMessage(new TextMessage(users));
//         }
//     }
// }


package com.prochat.handler;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import com.prochat.service.OllamaService;

@Component
public class ChatHandler extends TextWebSocketHandler {

    @Autowired
    private OllamaService ollamaService;

    private static Set<WebSocketSession> sessions = new HashSet<>();
    private static Map<WebSocketSession, String> userMap = new HashMap<>();

    // 🔥 NEW: username → session map (for private chat)
    private static Map<String, WebSocketSession> userSessions = new HashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.add(session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {

        String payload = message.getPayload();

        // ================== 🤖 AI MODE ==================
        if (payload.startsWith("AI|")) {

            String[] parts = payload.split("\\|", 3);
            String question = parts[2];

            String aiReply;
            try {
                aiReply = ollamaService.askAI(question);
            } catch (Exception e) {
                aiReply = "Local AI is not responding.";
            }

            broadcast("CASUAL|AI|🤖 " + aiReply);
            return;
        }

        // ================== 👤 JOIN ==================
        if (payload.startsWith("JOIN:")) {
            String username = payload.substring(5);

            userMap.put(session, username);
            userSessions.put(username, session); // 🔥 IMPORTANT

            broadcast("SYSTEM|🔵 " + username + " joined the chat");
            broadcastUsers();
            return;
        }

        // ================== 💬 CHAT ==================
        // NEW FORMAT: mode|sender|receiver|message
        String[] parts = payload.split("\\|", 4);

        if (parts.length < 3) return;

        String mode = parts[0];
        String sender = parts[1];

        // 🔥 PERSONAL MODE
        if (mode.equals("PERSONAL")) {

            String receiver = parts[2];
            String msg = parts[3];

            String finalMsg = "PERSONAL|" + sender + "|" + receiver + "|" + msg;

            // send to sender
            sendToUser(sender, finalMsg);

            // send to receiver
            sendToUser(receiver, finalMsg);

            return;
        }

        // ================== 🌐 GROUP CHAT ==================
        // format: MODE|sender|message
        broadcast(payload);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {

        String username = userMap.get(session);

        sessions.remove(session);
        userMap.remove(session);

        if (username != null) {
            userSessions.remove(username); // 🔥 remove mapping

            try {
                broadcast("SYSTEM|🔴 " + username + " left the chat");
                broadcastUsers();
            } catch (Exception ignored) {}
        }
    }

    // ================== 🔁 BROADCAST ==================
    private void broadcast(String msg) throws Exception {
        for (WebSocketSession s : sessions) {
            if (s.isOpen()) {
                s.sendMessage(new TextMessage(msg));
            }
        }
    }

    // ================== 👤 PRIVATE SEND ==================
    private void sendToUser(String username, String msg) throws Exception {

        WebSocketSession s = userSessions.get(username);

        if (s != null && s.isOpen()) {
            s.sendMessage(new TextMessage(msg));
        }
    }

    // ================== 👥 USERS LIST ==================
    private void broadcastUsers() throws Exception {
        String users = "USERS:" + String.join(",", userMap.values());
        for (WebSocketSession s : sessions) {
            if (s.isOpen()) {
                s.sendMessage(new TextMessage(users));
            }
        }
    }
}