package com.fast_food.entite;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
public class ProduitMenu {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToMany(mappedBy = "produitMenu")
    private List<Recette> recette;

    @ManyToOne
    @JoinColumn(name = "id_categorie")
    private Categorie categorie;

    @OneToMany(mappedBy = "produitMenu", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OptionGroupe> groupesOptions = new ArrayList<>();

    @OneToMany(mappedBy = "formule", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("ordre ASC, id ASC")
    private List<FormuleGroupe> groupesFormule = new ArrayList<>();

    private String description;
    private BigDecimal prix;
    private String imageUrl;
    private String nom;
    private boolean estDispo;
    private boolean estFormule;

    // Vrai si le stock actuel couvre la recette d'une portion (un produit sans recette est toujours en stock).
    // Les options ne sont pas prises en compte : leur stock est verifie a la commande.
    public boolean recetteEnStock() {
        if (recette == null) {
            return true;
        }
        return recette.stream().allMatch(r -> r.getMatierePremiere() == null
                || r.getQuantiteRequise() == null
                || r.getMatierePremiere().getQuantite().compareTo(r.getQuantiteRequise()) >= 0);
    }
}