package com.abis.evmpas.controller;

import com.abis.evmpas.dto.PurchaseRequestDto;
import com.abis.evmpas.entity.PurchaseRequest;
import com.abis.evmpas.entity.User;
import com.abis.evmpas.repository.PurchaseRequestRepository;
import com.abis.evmpas.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/request")
@RequiredArgsConstructor
public class PurchaseRequestController {

    private final PurchaseRequestRepository requestRepository;
    private final UserRepository userRepository;

    @GetMapping
    public List<PurchaseRequest> getAll() {
        return requestRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseRequest> getOne(@PathVariable Long id) {
        return requestRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public PurchaseRequest create(@RequestBody PurchaseRequestDto dto) {
        PurchaseRequest.PurchaseRequestBuilder builder = PurchaseRequest.builder()
                .department(dto.getDepartment())
                .itemName(dto.getItemName())
                .quantity(dto.getQuantity())
                .estimatedCost(dto.getEstimatedCost());
        if (dto.getPriority() != null) builder.priority(PurchaseRequest.Priority.valueOf(dto.getPriority().toUpperCase()));
        if (dto.getStatus() != null) builder.status(PurchaseRequest.Status.valueOf(dto.getStatus().toUpperCase()));
        if (dto.getEmployeeId() != null) {
            User emp = userRepository.findById(dto.getEmployeeId()).orElse(null);
            builder.employee(emp);
        }
        return requestRepository.save(builder.build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<PurchaseRequest> update(@PathVariable Long id, @RequestBody PurchaseRequestDto dto) {
        return requestRepository.findById(id).map(r -> {
            if (dto.getDepartment() != null) r.setDepartment(dto.getDepartment());
            if (dto.getItemName() != null) r.setItemName(dto.getItemName());
            if (dto.getQuantity() != null) r.setQuantity(dto.getQuantity());
            if (dto.getEstimatedCost() != null) r.setEstimatedCost(dto.getEstimatedCost());
            if (dto.getPriority() != null) r.setPriority(PurchaseRequest.Priority.valueOf(dto.getPriority().toUpperCase()));
            if (dto.getStatus() != null) r.setStatus(PurchaseRequest.Status.valueOf(dto.getStatus().toUpperCase()));
            return ResponseEntity.ok(requestRepository.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        requestRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Purchase request deleted"));
    }
}
