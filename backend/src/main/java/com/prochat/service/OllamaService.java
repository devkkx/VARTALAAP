package com.prochat.service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.concurrent.TimeUnit;

import org.json.JSONObject;
import org.springframework.stereotype.Service;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

@Service
public class OllamaService {

    private static final String OLLAMA_URL =
            "http://127.0.0.1:11434/api/generate";

    private final OkHttpClient client = new OkHttpClient.Builder()
            .connectTimeout(120, TimeUnit.SECONDS)
            .readTimeout(300, TimeUnit.SECONDS)
            .writeTimeout(100, TimeUnit.SECONDS)
            .build();

    public String askAI(String question) throws Exception {

        JSONObject body = new JSONObject();
        body.put("model", "llama3");
        body.put("prompt", question);
        body.put("stream", false);
        
        

        Request request = new Request.Builder()
                .url(OLLAMA_URL)
                .post(RequestBody.create(
                        body.toString(),
                        MediaType.parse("application/json")))
                .build();

        try (Response response = client.newCall(request).execute()) {

            if (!response.isSuccessful()) {
                throw new RuntimeException("Ollama error: " + response.code());
            }

            StringBuilder sb = new StringBuilder();
            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(response.body().byteStream()));

            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }

            JSONObject json = new JSONObject(sb.toString());
            return json.getString("response").trim();
        }
    }
}
// package com.prochat.service;

// import java.io.BufferedReader;
// import java.io.InputStreamReader;
// import java.util.concurrent.TimeUnit;

// import org.json.JSONArray;
// import org.json.JSONObject;
// import org.springframework.stereotype.Service;

// import okhttp3.MediaType;
// import okhttp3.OkHttpClient;
// import okhttp3.Request;
// import okhttp3.RequestBody;
// import okhttp3.Response;

// @Service
// public class OllamaService {

//     // Changed from Ollama URL to Gemini API URL
//     private static final String GEMINI_API_KEY = "AIzaSyAKqx-4R5gSCYHUbwAg4bbDYxmKAYUDu0M";

//     private static final String GEMINI_URL ="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key="+GEMINI_API_KEY;

//     private final OkHttpClient client = new OkHttpClient.Builder()
//             .connectTimeout(30, TimeUnit.SECONDS)
//             .readTimeout(180, TimeUnit.SECONDS)
//             .writeTimeout(30, TimeUnit.SECONDS)
//             .build();

//     public String askAI(String question) throws Exception {

//         // Gemini request body
//         JSONObject textPart = new JSONObject();
//         textPart.put("text", question);

//         JSONArray partsArray = new JSONArray();
//         partsArray.put(textPart);

//         JSONObject contentObject = new JSONObject();
//         contentObject.put("parts", partsArray);

//         JSONArray contentsArray = new JSONArray();
//         contentsArray.put(contentObject);

//         JSONObject body = new JSONObject();
//         body.put("contents", contentsArray);

//         Request request = new Request.Builder()
//                 .url(GEMINI_URL)
//                 .post(RequestBody.create(
//                         body.toString(),
//                         MediaType.parse("application/json")))
//                 .addHeader("Content-Type", "application/json")
//                 .build();

//         try (Response response = client.newCall(request).execute()) {

//             if (!response.isSuccessful()) {
//                 throw new RuntimeException("Gemini API error: " + response.code());
//             }

//             StringBuilder sb = new StringBuilder();
//             BufferedReader reader = new BufferedReader(
//                     new InputStreamReader(response.body().byteStream()));

//             String line;
//             while ((line = reader.readLine()) != null) {
//                 sb.append(line);
//             }

//             JSONObject json = new JSONObject(sb.toString());

//             // Extract Gemini response text
//             return json.getJSONArray("candidates")
//                     .getJSONObject(0)
//                     .getJSONObject("content")
//                     .getJSONArray("parts")
//                     .getJSONObject(0)
//                     .getString("text")
//                     .trim();
//         }
//     }
// }