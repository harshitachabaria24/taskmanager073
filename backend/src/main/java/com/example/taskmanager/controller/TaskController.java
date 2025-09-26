package com.example.taskmanager.controller;

import com.example.taskmanager.model.Task;
import com.example.taskmanager.repository.TaskRepository;
import com.example.taskmanager.service.S3Service;
import org.springframework.http.ResponseEntity;         // ✅ add this
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile; // ✅ add this

import java.io.IOException;
import java.util.List;


@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository taskRepository;
    private final S3Service s3Service;

    public TaskController(TaskRepository taskRepository, S3Service s3Service) {
        this.taskRepository = taskRepository;
        this.s3Service = s3Service;
    }

    @GetMapping
    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    @PostMapping
    public Task createTask(@RequestBody Task task) {
        return taskRepository.save(task);
    }

    @PutMapping("/{id}")
    public Task updateTask(@PathVariable Long id, @RequestBody Task task) {
        Task existing = taskRepository.findById(id).orElseThrow();
        existing.setTitle(task.getTitle());
        existing.setStatus(task.getStatus());
        existing.setAssignedTo(task.getAssignedTo());
        return taskRepository.save(existing);
    }

    @DeleteMapping("/{id}")
    public void deleteTask(@PathVariable Long id) {
        taskRepository.deleteById(id);
    }

    @PostMapping("/upload/{taskId}")
    public ResponseEntity<String> uploadAttachment(@PathVariable Long taskId,
                                                   @RequestParam("file") MultipartFile file) throws IOException {
        String url = s3Service.uploadFile(file);
        Task task = taskRepository.findById(taskId).orElseThrow();
        task.setAttachmentUrl(url);
        taskRepository.save(task);
        return ResponseEntity.ok(url);
    }
}
