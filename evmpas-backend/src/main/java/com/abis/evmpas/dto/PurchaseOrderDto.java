package com.abis.evmpas.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class PurchaseOrderDto {
    private Long vendorId;
    private Long purchaseRequestId;
    private Double approvedAmount;
    private LocalDate deliveryDate;
    private String status;
}
