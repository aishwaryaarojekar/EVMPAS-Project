package com.abis.evmpas.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "purchase_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employee_id")
    private User employee;

    private String department;

    @Column(nullable = false)
    private String itemName;

    private Integer quantity;

    private Double estimatedCost;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.PENDING;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Priority { LOW, MEDIUM, HIGH, URGENT }
    public enum Status { PENDING, MANAGER_APPROVED, REJECTED, PROCUREMENT_REVIEW, CONVERTED_TO_PO }
}
