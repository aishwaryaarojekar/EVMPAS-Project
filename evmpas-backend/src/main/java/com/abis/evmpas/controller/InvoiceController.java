package com.abis.evmpas.controller;

import com.abis.evmpas.dto.InvoiceDto;
import com.abis.evmpas.entity.Invoice;
import com.abis.evmpas.repository.InvoiceRepository;
import com.abis.evmpas.repository.PurchaseOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/invoice")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceRepository invoiceRepository;
    private final PurchaseOrderRepository orderRepository;

    @GetMapping
    public List<Invoice> getAll() {
        return invoiceRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Invoice> getOne(@PathVariable Long id) {
        return invoiceRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Invoice create(@RequestBody InvoiceDto dto) {
        Invoice.InvoiceBuilder builder = Invoice.builder()
                .invoiceNumber("INV-" + System.currentTimeMillis() % 100000 + "-" + ThreadLocalRandom.current().nextInt(100, 999))
                .amount(dto.getAmount())
                .taxAmount(dto.getTaxAmount());
        if (dto.getPaymentStatus() != null) builder.paymentStatus(Invoice.PaymentStatus.valueOf(dto.getPaymentStatus().toUpperCase()));
        if (dto.getPurchaseOrderId() != null) builder.purchaseOrder(orderRepository.findById(dto.getPurchaseOrderId()).orElse(null));
        return invoiceRepository.save(builder.build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Invoice> update(@PathVariable Long id, @RequestBody InvoiceDto dto) {
        return invoiceRepository.findById(id).map(inv -> {
            if (dto.getAmount() != null) inv.setAmount(dto.getAmount());
            if (dto.getTaxAmount() != null) inv.setTaxAmount(dto.getTaxAmount());
            if (dto.getPaymentStatus() != null) inv.setPaymentStatus(Invoice.PaymentStatus.valueOf(dto.getPaymentStatus().toUpperCase()));
            return ResponseEntity.ok(invoiceRepository.save(inv));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        invoiceRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Invoice deleted"));
    }
}
