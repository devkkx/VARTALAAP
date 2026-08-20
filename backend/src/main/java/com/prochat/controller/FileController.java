package com.prochat.controller;

import java.io.File;
import java.sql.Timestamp;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.prochat.model.FileMessage;
import com.prochat.repository.FileMessageRepository;

@RestController
@CrossOrigin
public class FileController {

    @Autowired
    private FileMessageRepository fileRepository;

    // ================= GET ALL FILES =================
    @GetMapping("/files")
    public List<FileMessage> getFiles() {

        return fileRepository.findAll();
    }

    // ================= UPLOAD FILE =================
    @PostMapping(
            value = "/upload",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )

    public Map<String, Object> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("sender") String sender,
            @RequestParam("receiver") String receiver,
            @RequestParam("mode") String mode
    ) {

        Map<String, Object> response
                = new HashMap<>();

        try {

            // uploads folder
            String uploadDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator;
            System.err.println("Upload Directory: " + uploadDir);

            File dir = new File(uploadDir);

            if (!dir.exists()) {
                dir.mkdirs();
            }

            // unique filename
            String fileName
                    = System.currentTimeMillis()
                    + "_"
                    + file.getOriginalFilename();

            // actual save path
            String filePath
                    = uploadDir + fileName;

            // save file physically
            file.transferTo(
                    new File(filePath)
            );

            // ================= DATABASE =================
            FileMessage msg
                    = new FileMessage();

            msg.setSender(sender);
            msg.setReceiver(receiver);

            msg.setMode(mode);

            msg.setFileName(
                    file.getOriginalFilename()
            );

            msg.setFileType(
                    file.getContentType()
            );

            // IMPORTANT
            msg.setFilePath(
                    "/uploads/" + fileName
            );

            msg.setUploadTime(
                    new Timestamp(
                            System.currentTimeMillis()
                    )
            );

            // SAVE TO DATABASE
            fileRepository.save(msg);

            // ================= RESPONSE =================
            response.put("success", true);

            response.put("sender", sender);
            response.put("receiver", receiver);

            response.put("mode", mode);

            response.put(
                    "fileName",
                    file.getOriginalFilename()
            );

            response.put(
                    "fileType",
                    file.getContentType()
            );

            response.put(
                    "filePath",
                    "/uploads/" + fileName
            );

            return response;

        } catch (Exception e) {

            e.printStackTrace();

            response.put("success", false);

            response.put(
                    "error",
                    e.getMessage()
            );

            return response;
        }
    }
}
