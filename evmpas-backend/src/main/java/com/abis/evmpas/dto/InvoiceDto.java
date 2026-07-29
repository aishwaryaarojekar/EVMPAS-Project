package com.abis.evmpas.dto;

import lombok.Data;

@Data
public class InvoiceDto {
    private Long purchaseOrderId;
    private Double amount;
    private Double taxAmount;
    private String paymentStatus;
}
