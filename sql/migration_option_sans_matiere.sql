-- A executer une fois sur une base creee avant cette correction :
-- une option peut ne deduire aucune matiere premiere (ex : « Sans oignon »).
ALTER TABLE option_item
    ALTER COLUMN id_matiere DROP NOT NULL,
    ALTER COLUMN quantite_deduite DROP NOT NULL;
