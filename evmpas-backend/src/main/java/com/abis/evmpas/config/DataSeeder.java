package com.abis.evmpas.config;

import com.abis.evmpas.entity.*;
import com.abis.evmpas.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final VendorRepository vendorRepository;
    private final PurchaseRequestRepository requestRepository;
    private final PurchaseOrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return; // already seeded
        }

        String pwd = passwordEncoder.encode("password123");

        User admin = userRepository.save(User.builder()
                .name("Aishwaryaa Deshmukh").email("admin@evmpas.com").password(pwd)
                .department("Administration").role(User.Role.ADMIN).build());

        User manager = userRepository.save(User.builder()
                .name("Rohan Kulkarni").email("manager@evmpas.com").password(pwd)
                .department("Operations").role(User.Role.MANAGER).build());

        User procurement = userRepository.save(User.builder()
                .name("Sneha Patil").email("procurement@evmpas.com").password(pwd)
                .department("Procurement").role(User.Role.PROCUREMENT).build());

        User finance = userRepository.save(User.builder()
                .name("Amit Joshi").email("finance@evmpas.com").password(pwd)
                .department("Finance").role(User.Role.FINANCE).build());

        User emp1 = userRepository.save(User.builder()
                .name("Priya Sharma").email("priya@evmpas.com").password(pwd)
                .department("IT").role(User.Role.EMPLOYEE).build());

        User emp2 = userRepository.save(User.builder()
                .name("Karan Mehta").email("karan@evmpas.com").password(pwd)
                .department("Manufacturing").role(User.Role.EMPLOYEE).build());

        // ===== Vendors =====
        Vendor v1 = vendorRepository.save(Vendor.builder()
                .companyName("Bharat Steel Industries").gstNumber("27AAAPB1234C1ZQ")
                .contactPerson("Vikram Rao").email("sales@bharatsteel.com").phone("9876543210")
                .vendorRating(4.5).status(Vendor.Status.APPROVED).build());

        Vendor v2 = vendorRepository.save(Vendor.builder()
                .companyName("Pune Electronics Pvt Ltd").gstNumber("27AACPE5678D1ZR")
                .contactPerson("Anjali Deshpande").email("contact@puneelectronics.com").phone("9823456789")
                .vendorRating(4.2).status(Vendor.Status.APPROVED).build());

        Vendor v3 = vendorRepository.save(Vendor.builder()
                .companyName("Maharashtra Packaging Co").gstNumber("27AADPM9012E1ZS")
                .contactPerson("Suresh Nair").email("info@mhpackaging.com").phone("9765432109")
                .vendorRating(3.8).status(Vendor.Status.APPROVED).build());

        Vendor v4 = vendorRepository.save(Vendor.builder()
                .companyName("Deccan Office Supplies").gstNumber("27AAEPD3456F1ZT")
                .contactPerson("Meena Iyer").email("sales@deccanoffice.com").phone("9654321098")
                .vendorRating(3.0).status(Vendor.Status.PENDING).build());

        Vendor v5 = vendorRepository.save(Vendor.builder()
                .companyName("Konkan Logistics Solutions").gstNumber("27AAFPK7890G1ZU")
                .contactPerson("Rahul Kadam").email("ops@konkanlogistics.com").phone("9543210987")
                .vendorRating(2.1).status(Vendor.Status.BLACKLISTED).build());

        // ===== Purchase Requests =====
        PurchaseRequest r1 = requestRepository.save(PurchaseRequest.builder()
                .employee(emp1).department("IT").itemName("Dell Laptops (x10)")
                .quantity(10).estimatedCost(650000.0).priority(PurchaseRequest.Priority.HIGH)
                .status(PurchaseRequest.Status.CONVERTED_TO_PO).createdAt(LocalDateTime.now().minusDays(20)).build());

        PurchaseRequest r2 = requestRepository.save(PurchaseRequest.builder()
                .employee(emp2).department("Manufacturing").itemName("Steel Rods (5 Tonnes)")
                .quantity(5).estimatedCost(425000.0).priority(PurchaseRequest.Priority.URGENT)
                .status(PurchaseRequest.Status.CONVERTED_TO_PO).createdAt(LocalDateTime.now().minusDays(15)).build());

        PurchaseRequest r3 = requestRepository.save(PurchaseRequest.builder()
                .employee(emp1).department("IT").itemName("Network Switches (x8)")
                .quantity(8).estimatedCost(96000.0).priority(PurchaseRequest.Priority.MEDIUM)
                .status(PurchaseRequest.Status.PROCUREMENT_REVIEW).createdAt(LocalDateTime.now().minusDays(8)).build());

        PurchaseRequest r4 = requestRepository.save(PurchaseRequest.builder()
                .employee(emp2).department("Manufacturing").itemName("Packaging Cartons (2000 units)")
                .quantity(2000).estimatedCost(140000.0).priority(PurchaseRequest.Priority.MEDIUM)
                .status(PurchaseRequest.Status.MANAGER_APPROVED).createdAt(LocalDateTime.now().minusDays(4)).build());

        PurchaseRequest r5 = requestRepository.save(PurchaseRequest.builder()
                .employee(emp1).department("Administration").itemName("Office Stationery Bulk Order")
                .quantity(1).estimatedCost(25000.0).priority(PurchaseRequest.Priority.LOW)
                .status(PurchaseRequest.Status.PENDING).createdAt(LocalDateTime.now().minusDays(2)).build());

        PurchaseRequest r6 = requestRepository.save(PurchaseRequest.builder()
                .employee(emp2).department("Manufacturing").itemName("Hydraulic Press Machine")
                .quantity(1).estimatedCost(980000.0).priority(PurchaseRequest.Priority.HIGH)
                .status(PurchaseRequest.Status.REJECTED).createdAt(LocalDateTime.now().minusDays(10)).build());

        // ===== Purchase Orders =====
        PurchaseOrder po1 = orderRepository.save(PurchaseOrder.builder()
                .poNumber("PO-2026-1001").vendor(v2).purchaseRequest(r1)
                .approvedAmount(640000.0).deliveryDate(LocalDate.now().plusDays(5))
                .status(PurchaseOrder.Status.GOODS_RECEIVED).createdAt(LocalDateTime.now().minusDays(18)).build());

        PurchaseOrder po2 = orderRepository.save(PurchaseOrder.builder()
                .poNumber("PO-2026-1002").vendor(v1).purchaseRequest(r2)
                .approvedAmount(420000.0).deliveryDate(LocalDate.now().plusDays(2))
                .status(PurchaseOrder.Status.SENT_TO_VENDOR).createdAt(LocalDateTime.now().minusDays(12)).build());

        PurchaseOrder po3 = orderRepository.save(PurchaseOrder.builder()
                .poNumber("PO-2026-1003").vendor(v3).purchaseRequest(r4)
                .approvedAmount(138000.0).deliveryDate(LocalDate.now().plusDays(10))
                .status(PurchaseOrder.Status.CREATED).createdAt(LocalDateTime.now().minusDays(3)).build());

        PurchaseOrder po4 = orderRepository.save(PurchaseOrder.builder()
                .poNumber("PO-2026-0998").vendor(v2).purchaseRequest(null)
                .approvedAmount(210000.0).deliveryDate(LocalDate.now().minusDays(5))
                .status(PurchaseOrder.Status.CLOSED).createdAt(LocalDateTime.now().minusDays(40)).build());

        // ===== Invoices =====
        invoiceRepository.save(Invoice.builder()
                .invoiceNumber("INV-2026-5001").purchaseOrder(po1)
                .amount(640000.0).taxAmount(115200.0)
                .paymentStatus(Invoice.PaymentStatus.PAID).createdAt(LocalDateTime.now().minusDays(10)).build());

        invoiceRepository.save(Invoice.builder()
                .invoiceNumber("INV-2026-5002").purchaseOrder(po2)
                .amount(420000.0).taxAmount(75600.0)
                .paymentStatus(Invoice.PaymentStatus.VERIFIED).createdAt(LocalDateTime.now().minusDays(5)).build());

        invoiceRepository.save(Invoice.builder()
                .invoiceNumber("INV-2026-5003").purchaseOrder(po4)
                .amount(210000.0).taxAmount(37800.0)
                .paymentStatus(Invoice.PaymentStatus.PAID).createdAt(LocalDateTime.now().minusDays(35)).build());

        invoiceRepository.save(Invoice.builder()
                .invoiceNumber("INV-2026-5004").purchaseOrder(po3)
                .amount(138000.0).taxAmount(24840.0)
                .paymentStatus(Invoice.PaymentStatus.PENDING).createdAt(LocalDateTime.now().minusDays(1)).build());

        // ===== Audit Logs =====
        auditLogRepository.saveAll(List.of(
                AuditLog.builder().username("admin@evmpas.com").module("Vendor").action("Approved vendor Bharat Steel Industries").timestamp(LocalDateTime.now().minusDays(19)).build(),
                AuditLog.builder().username("manager@evmpas.com").module("Purchase Request").action("Approved request for Packaging Cartons").timestamp(LocalDateTime.now().minusDays(4)).build(),
                AuditLog.builder().username("procurement@evmpas.com").module("Purchase Order").action("Created PO-2026-1003 for Maharashtra Packaging Co").timestamp(LocalDateTime.now().minusDays(3)).build(),
                AuditLog.builder().username("finance@evmpas.com").module("Invoice").action("Marked INV-2026-5001 as PAID").timestamp(LocalDateTime.now().minusDays(10)).build(),
                AuditLog.builder().username("admin@evmpas.com").module("Vendor").action("Blacklisted vendor Konkan Logistics Solutions").timestamp(LocalDateTime.now().minusDays(25)).build(),
                AuditLog.builder().username("manager@evmpas.com").module("Purchase Request").action("Rejected request for Hydraulic Press Machine").timestamp(LocalDateTime.now().minusDays(10)).build()
        ));

        System.out.println("=========================================");
        System.out.println("EVMPAS demo data seeded successfully.");
        System.out.println("Login with: admin@evmpas.com / password123");
        System.out.println("Other demo logins (same password): manager@evmpas.com, procurement@evmpas.com, finance@evmpas.com, priya@evmpas.com, karan@evmpas.com");
        System.out.println("=========================================");
    }
}
