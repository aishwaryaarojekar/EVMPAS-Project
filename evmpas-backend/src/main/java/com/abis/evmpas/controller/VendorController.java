package com.abis.evmpas.controller;

import com.abis.evmpas.entity.Vendor;
import com.abis.evmpas.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vendors")
@RequiredArgsConstructor
public class VendorController {

    private final VendorRepository vendorRepository;

    @GetMapping
    public List<Vendor> getAll() {
        return vendorRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vendor> getOne(@PathVariable Long id) {
        return vendorRepository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Vendor create(@RequestBody Vendor vendor) {
        return vendorRepository.save(vendor);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vendor> update(@PathVariable Long id, @RequestBody Vendor updated) {
        return vendorRepository.findById(id).map(v -> {
            v.setCompanyName(updated.getCompanyName());
            v.setGstNumber(updated.getGstNumber());
            v.setContactPerson(updated.getContactPerson());
            v.setEmail(updated.getEmail());
            v.setPhone(updated.getPhone());
            v.setVendorRating(updated.getVendorRating());
            v.setStatus(updated.getStatus());
            return ResponseEntity.ok(vendorRepository.save(v));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        vendorRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Vendor deleted"));
    }
}
