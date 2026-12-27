package com.fast_food.dto;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import lombok.Data;

@Data
public class ProduitMenuResponse {
    private Long id;
    private String nom; 
    private String description;
    private BigDecimal prix;
    private String imageUrl;
    private Boolean estDispo;
    // Faux quand un ingredient de la recette manque : le produit est "epuise" pour le client
    private boolean enStock = true;
    private CategorieResponse categorie;
    private List<RecetteItemResponse> recette;
    private List<OptionGroupeResponse> groupesOptions;
    private boolean estFormule;
    private boolean formuleRealisable;
    private List<FormuleGroupeResponse> groupesFormule = new ArrayList<>();
}
