package com.abis.evmpas.controller;

import com.abis.evmpas.dto.PurchaseOrderDto;
import com.abis.evmpas.entity.PurchaseOrder;
import com.abis.evmpas.repository.PurchaseOrderRepository;
import com.abis.evmpas.repository.PurchaseRequestRepository;
import com.abis.evmpas.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/purchase-order")
@RequiredArgsConstructor
public class PurchaseOrderController {

    private final PurchaseOrderRepository orderRepository;
    private final VendorRepository vendorRepository;
    private final PurchaseRequestRepository requestRepository;

    @GetMapping
    public List<PurchaseOrder> getAll() {
        return orderRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrder> getOne(@PathVariable Long id) {
        return orderRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public PurchaseOrder create(@RequestBody PurchaseOrderDto dto) {
        PurchaseOrder.PurchaseOrderBuilder builder = PurchaseOrder.builder()
                .poNumber("PO-" + System.currentTimeMillis() % 100000 + "-" + ThreadLocalRandom.current().nextInt(100, 999))
                .approvedAmount(dto.getApprovedAmount())
                .deliveryDate(dto.getDeliveryDate());
        if (dto.getStatus() != null) builder.status(PurchaseOrder.Status.valueOf(dto.getStatus().toUpperCase()));
        if (dto.getVendorId() != null) builder.vendor(vendorRepository.findById(dto.getVendorId()).orElse(null));
        if (dto.getPurchaseRequestId() != null) builder.purchaseRequest(requestRepository.findById(dto.getPurchaseRequestId()).orElse(null));
        return orderRepository.save(builder.build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<PurchaseOrder> update(@PathVariable Long id, @RequestBody PurchaseOrderDto dto) {
        return orderRepository.findById(id).map(o -> {
            if (dto.getApprovedAmount() != null) o.setApprovedAmount(dto.getApprovedAmount());
            if (dto.getDeliveryDate() != null) o.setDeliveryDate(dto.getDeliveryDate());
            if (dto.getStatus() != null) o.setStatus(PurchaseOrder.Status.valueOf(dto.getStatus().toUpperCase()));
            if (dto.getVendorId() != null) o.setVendor(vendorRepository.findById(dto.getVendorId()).orElse(o.getVendor()));
            return ResponseEntity.ok(orderRepository.save(o));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        orderRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Purchase order deleted"));
    }
}
