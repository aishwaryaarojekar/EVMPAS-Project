package com.abis.evmpas.dto;

import lombok.Data;

@Data
public class PurchaseRequestDto {
    private Long employeeId;
    private String department;
    private String itemName;
    private Integer quantity;
    private Double estimatedCost;
    private String priority;
    private String status;
}
