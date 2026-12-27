package com.fast_food.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.Data;

@Data
public class ModifierStockRequest {
    @NotNull(message = "La quantité est obligatoire.")
    @PositiveOrZero(message = "La quantité doit être positive ou nulle.")
    private BigDecimal quantite;
    private String uniteMesure;
}