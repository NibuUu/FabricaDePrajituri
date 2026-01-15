# Cerinta 1 - Modelul ER (Entitate-Relatie)
## Fabrica de Prajituri (Notatie Chen)
### 8 Entitati | Cardinalitati: 1 = Unu, N/M = Multi

**Nota:** In notația Chen, relațiile N:M se reprezintă direct ca romb între entități (nu ca tabel separat). Tabelul asociativ apare doar în schema relațională (Cerința 2).

---

## LEGENDA

| Simbol | Descriere |
|--------|-----------|
| Dreptunghi | Entitate (Tabel in baza de date) |
| Elipsa | Atribut |
| Elipsa subliniata | Cheie Primara (PK) |
| Romb | Relatie (N:M = multi-la-multi) |
| Linie | Legatura intre entitati |

---

## ENTITATI SI ATRIBUTE

### 1. CATEGORII
- **id** (PK)
- denumire
- descriere

### 2. INGREDIENTE
- **id** (PK)
- denumire
- unitate_masura
- stoc
- pret_unitar
- furnizor
- data_expirare
- este_alergen

### 3. PRAJITURI
- **id** (PK)
- denumire
- descriere
- pret
- gramaj
- calorii
- timp_preparare
- este_disponibila

### 4. ANGAJATI
- **id** (PK)
- cnp
- nume
- prenume
- telefon
- email
- data_angajare
- functie
- salariu

### 5. CLIENTI
- **id** (PK)
- nume
- prenume
- telefon
- email
- adresa
- data_inregistrare
- puncte_fidelitate

### 6. COMENZI
- **id** (PK)
- data_comanda
- data_livrare
- adresa_livrare
- total
- status
- metoda_plata
- observatii

### 7. FURNIZORI
- **id** (PK)
- denumire
- cui
- telefon
- email
- adresa
- persoana_contact
- is_active

### 8. RETETE
- **id** (PK)
- instructiuni
- timp_preparare
- dificultate
- numar_portii

### Relatia N:M: CONTINE (intre RETETE si INGREDIENTE)
In notația Chen, relatia many-to-many se reprezinta ca un **romb**.

**Nota:** In schema relationala (Cerinta 2), aceasta relatie devine tabelul asociativ `reteta_ingrediente`.

### Relatia N:M: COMANDA_PRAJITURI (intre COMENZI si PRAJITURI)
- cantitate
- pret_unitar
- subtotal

---

## RELATII SI CARDINALITATI

| Relatie | Entitati | Cardinalitate | Descriere |
|---------|----------|---------------|-----------|
| Apartine_Categorie | PRAJITURI - CATEGORII | N:1 | O prajitura apartine unei categorii, o categorie contine mai multe prajituri |
| Are_Reteta | PRAJITURI - RETETE | 1:1 | O prajitura are o reteta, o reteta apartine unei prajituri |
| Contine_Ingredient | RETETE - INGREDIENTE | N:M | O reteta contine mai multe ingrediente, un ingredient poate fi in mai multe retete |
| Plaseaza | CLIENTI - COMENZI | 1:N | Un client plaseaza mai multe comenzi |
| Contine_Prajitura | COMENZI - PRAJITURI | N:M | O comanda contine mai multe prajituri, o prajitura poate fi in mai multe comenzi |
| Proceseaza | ANGAJATI - COMENZI | 1:N | Un angajat proceseaza mai multe comenzi |
| Prepara | ANGAJATI - PRAJITURI | N:M | Un angajat poate prepara mai multe prajituri, o prajitura poate fi preparata de mai multi angajati |
| Livreaza | FURNIZORI - INGREDIENTE | 1:N | Un furnizor livreaza mai multe ingrediente |

---

## DIAGRAMA ER - Reprezentare Textuala

```
                                    +------------------+
                                    |    CATEGORII     |
                                    +------------------+
                                    | id (PK)          |
                                    | denumire         |
                                    | descriere        |
                                    +--------+---------+
                                             |
                                             | 1
                                             |
                                    [Apartine_Categorie]
                                             |
                                             | N
+------------------+                +--------+---------+                +------------------+
|   FURNIZORI      |                |    PRAJITURI     |                |     CLIENTI      |
+------------------+                +------------------+                +------------------+
| id (PK)          |                | id (PK)          |                | id (PK)          |
| denumire         |                | denumire         |                | nume             |
| cui              |                | descriere        |                | prenume          |
| telefon          |                | pret             |                | telefon          |
| email            |                | gramaj           |                | email            |
+--------+---------+                | este_disponibila |                | puncte_fidelitate|
         |                          +--------+---------+                +--------+---------+
         | 1                                 |                                   |
         |                                   | 1                                 | 1
    [Livreaza]                         [Are_Reteta]                        [Plaseaza]
         |                                   |                                   |
         | N                                 | 1                                 | N
+--------+---------+                +--------+---------+                +--------+---------+
|   INGREDIENTE    |                |     RETETE       |                |     COMENZI      |
+------------------+                +------------------+                +------------------+
| id (PK)          |                | id (PK)          |                | id (PK)          |
| denumire         |                | instructiuni     |                | data_comanda     |
| unitate_masura   |                | timp_preparare   |                | data_livrare     |
| stoc             |                | dificultate      |                | total            |
| pret_unitar      |                | numar_portii     |                | status           |
| data_expirare    |                +--------+---------+                +--------+---------+
+--------+---------+                         |                                   |
         |                                   | N                                 | N
         | N                                 |                                   |
         |                          [Contine_Ingredient]               [Contine_Prajitura]
         |                                   |                                   |
         +-----------------------------------+                                   | N
                                                                        +--------+---------+
                                                                        |    PRAJITURI     |
                                                                        +------------------+

+------------------+
|    ANGAJATI      |
+------------------+
| id (PK)          |
| cnp              |
| nume             |----[Proceseaza]----> COMENZI
| prenume          |
| functie          |----[Prepara]-------> PRAJITURI
| salariu          |
+------------------+
```

---

## Nota pentru Draw.io

Pentru a crea diagrama in draw.io:
1. Foloseste **dreptunghiuri** (culoare portocalie/maro) pentru ENTITATI
2. Foloseste **elipse** (culoare mov/violet) pentru ATRIBUTE
3. Foloseste **elipse subliniate** pentru CHEILE PRIMARE
4. Foloseste **romburi** (culoare galbena) pentru RELATII
5. Conecteaza entitatile cu relatiile folosind linii
6. Noteaza cardinalitatile (1, N, M) pe fiecare linie
