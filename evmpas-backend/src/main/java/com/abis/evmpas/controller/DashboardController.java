package com.abis.evmpas.controller;

import com.abis.evmpas.entity.Invoice;
import com.abis.evmpas.entity.PurchaseOrder;
import com.abis.evmpas.entity.PurchaseRequest;
import com.abis.evmpas.entity.Vendor;
import com.abis.evmpas.repository.InvoiceRepository;
import com.abis.evmpas.repository.PurchaseOrderRepository;
import com.abis.evmpas.repository.PurchaseRequestRepository;
import com.abis.evmpas.repository.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final VendorRepository vendorRepository;
    private final PurchaseRequestRepository requestRepository;
    private final PurchaseOrderRepository orderRepository;
    private final InvoiceRepository invoiceRepository;

    @GetMapping("/admin")
    public Map<String, Object> admin() {
        Map<String, Object> kpis = new HashMap<>();
        var vendors = vendorRepository.findAll();
        var requests = requestRepository.findAll();
        var orders = orderRepository.findAll();
        var invoices = invoiceRepository.findAll();

        kpis.put("totalVendors", vendors.size());
        kpis.put("activeVendors", vendors.stream().filter(v -> v.getStatus() == Vendor.Status.APPROVED).count());
        kpis.put("purchaseRequests", requests.size());
        kpis.put("pendingApprovals", requests.stream().filter(r -> r.getStatus() == PurchaseRequest.Status.PENDING).count());
        kpis.put("purchaseOrders", orders.size());
        kpis.put("completedOrders", orders.stream().filter(o -> o.getStatus() == PurchaseOrder.Status.CLOSED).count());
        kpis.put("invoicePending", invoices.stream().filter(i -> i.getPaymentStatus() == Invoice.PaymentStatus.PENDING).count());
        double monthlyCost = orders.stream().mapToDouble(o -> o.getApprovedAmount() == null ? 0 : o.getApprovedAmount()).sum();
        kpis.put("monthlyProcurementCost", monthlyCost);

        return kpis;
    }

    @GetMapping("/procurement")
    public Map<String, Object> procurement() {
        Map<String, Object> data = new HashMap<>();
        data.put("requests", requestRepository.findAll());
        data.put("orders", orderRepository.findAll());
        return data;
    }

    @GetMapping("/finance")
    public Map<String, Object> finance() {
        Map<String, Object> data = new HashMap<>();
        var invoices = invoiceRepository.findAll();
        data.put("invoices", invoices);
        data.put("totalPaid", invoices.stream().filter(i -> i.getPaymentStatus() == Invoice.PaymentStatus.PAID).mapToDouble(i -> i.getAmount() == null ? 0 : i.getAmount()).sum());
        data.put("totalPending", invoices.stream().filter(i -> i.getPaymentStatus() == Invoice.PaymentStatus.PENDING).mapToDouble(i -> i.getAmount() == null ? 0 : i.getAmount()).sum());
        return data;
    }
}
