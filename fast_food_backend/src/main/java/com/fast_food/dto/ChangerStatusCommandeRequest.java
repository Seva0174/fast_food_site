package com.fast_food.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ChangerStatusCommandeRequest {
    @NotBlank(message = "Le statut est obligatoire.")
    private String status;
}
