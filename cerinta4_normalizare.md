# Cerinta 4 - Normalizarea Relatiilor

## Fabrica de Prajituri - Exemple de relatii care NU respecta formele normale

---

## 1. Forma Normala 1 (FN1)

### Definitie
O relatie este in **FN1** daca fiecarui atribut ii corespunde o **valoare atomica** (nu contine multimi de valori).

### Exemplu de relatie care NU respecta FN1

**Tabel: `prajituri_neatomic`**

| prajitura_id | denumire | ingrediente | alergeni |
|--------------|----------|-------------|----------|
| 1 | Tort Ciocolata | {Faina, Oua, Zahar, Ciocolata, Frisca} | {Gluten, Oua, Lactoza} |
| 2 | Ecler cu vanilie | {Faina, Oua, Unt, Vanilie} | {Gluten, Oua, Lactoza} |
| 3 | Tarta cu capsuni | {Faina, Capsuni, Lapte, Zahar} | {Gluten, Lactoza} |

**Problema:** Atributele `ingrediente` si `alergeni` contin multimi de valori, nu sunt atomice.

### Normalizare la FN1

**Tabel: `prajituri`** (normalizat)
| prajitura_id | denumire |
|--------------|----------|
| 1 | Tort Ciocolata |
| 2 | Ecler cu vanilie |
| 3 | Tarta cu capsuni |

**Tabel: `prajitura_ingrediente`** (nou)
| prajitura_id | ingredient |
|--------------|------------|
| 1 | Faina |
| 1 | Oua |
| 1 | Zahar |
| 1 | Ciocolata |
| 1 | Frisca |
| 2 | Faina |
| 2 | Oua |
| 2 | Unt |
| 2 | Vanilie |
| 3 | Faina |
| 3 | Capsuni |
| 3 | Lapte |
| 3 | Zahar |

**Tabel: `prajitura_alergeni`** (nou)
| prajitura_id | alergen |
|--------------|---------|
| 1 | Gluten |
| 1 | Oua |
| 1 | Lactoza |
| 2 | Gluten |
| 2 | Oua |
| 2 | Lactoza |
| 3 | Gluten |
| 3 | Lactoza |

---

## 2. Forma Normala 2 (FN2)

### Definitie
O relatie este in **FN2** daca:
- Este in FN1
- Fiecare atribut care nu este cheie depinde de **intreaga cheie primara** (nu exista dependente partiale)

### Exemplu de relatie care NU respecta FN2

**Tabel: `comanda_detalii`** (cheie compusa: comanda_id, prajitura_id)

| comanda_id | prajitura_id | client_nume | client_telefon | prajitura_denumire | prajitura_pret | cantitate | subtotal |
|------------|--------------|-------------|----------------|-------------------|----------------|-----------|----------|
| C1 | P1 | Popescu Ion | 0741111111 | Tort Ciocolata | 180.00 | 1 | 180.00 |
| C1 | P2 | Popescu Ion | 0741111111 | Ecler cu vanilie | 12.00 | 2 | 24.00 |
| C2 | P1 | Ionescu Maria | 0742222222 | Tort Ciocolata | 180.00 | 2 | 360.00 |
| C2 | P3 | Ionescu Maria | 0742222222 | Tarta capsuni | 95.00 | 1 | 95.00 |

**Problema - Dependente partiale:**
- `comanda_id` -> `client_nume`, `client_telefon` (depinde doar de o parte a cheii)
- `prajitura_id` -> `prajitura_denumire`, `prajitura_pret` (depinde doar de o parte a cheii)

### Normalizare la FN2

**Tabel: `comenzi`**
| comanda_id | client_nume | client_telefon |
|------------|-------------|----------------|
| C1 | Popescu Ion | 0741111111 |
| C2 | Ionescu Maria | 0742222222 |

**Tabel: `prajituri`**
| prajitura_id | prajitura_denumire | prajitura_pret |
|--------------|-------------------|----------------|
| P1 | Tort Ciocolata | 180.00 |
| P2 | Ecler cu vanilie | 12.00 |
| P3 | Tarta capsuni | 95.00 |

**Tabel: `comanda_prajituri`**
| comanda_id | prajitura_id | cantitate | subtotal |
|------------|--------------|-----------|----------|
| C1 | P1 | 1 | 180.00 |
| C1 | P2 | 2 | 24.00 |
| C2 | P1 | 2 | 360.00 |
| C2 | P3 | 1 | 95.00 |

---

## 3. Forma Normala 3 (FN3)

### Definitie
O relatie este in **FN3** daca:
- Este in FN2
- Nu exista **dependente tranzitive** (atributele non-cheie depind direct de cheie, nu prin intermediul altor atribute)

### Exemplu de relatie care NU respecta FN3

**Tabel: `prajituri_cu_categorie`** (cheie primara: prajitura_id)

| prajitura_id | denumire | categorie_id | categorie_denumire | categorie_descriere | pret |
|--------------|----------|--------------|-------------------|---------------------|------|
| P1 | Tort Ciocolata | C1 | Torturi | Torturi festive | 180.00 |
| P2 | Tort Red Velvet | C1 | Torturi | Torturi festive | 220.00 |
| P3 | Ecler cu vanilie | C2 | Eclere | Prajituri opărite | 12.00 |
| P4 | Profiterol | C2 | Eclere | Prajituri opărite | 18.00 |
| P5 | Amandina | C3 | Traditionale | Prajituri romanesti | 15.00 |

**Problema - Dependenta tranzitiva:**
- `prajitura_id` -> `categorie_id` -> `categorie_denumire`, `categorie_descriere`
- `categorie_denumire` si `categorie_descriere` depind tranzitiv de `prajitura_id` prin `categorie_id`

**Anomalii:**
- **Redundanta:** "Torturi", "Torturi festive" se repeta pentru fiecare tort
- **Anomalie la UPDATE:** Daca schimbam descrierea categoriei, trebuie actualizat in toate randurile
- **Anomalie la DELETE:** Daca stergem toate prajiturile din categoria Traditionale, pierdem informatia despre acea categorie

### Normalizare la FN3

**Tabel: `prajituri`**
| prajitura_id | denumire | categorie_id | pret |
|--------------|----------|--------------|------|
| P1 | Tort Ciocolata | C1 | 180.00 |
| P2 | Tort Red Velvet | C1 | 220.00 |
| P3 | Ecler cu vanilie | C2 | 12.00 |
| P4 | Profiterol | C2 | 18.00 |
| P5 | Amandina | C3 | 15.00 |

**Tabel: `categorii`**
| categorie_id | categorie_denumire | categorie_descriere |
|--------------|-------------------|---------------------|
| C1 | Torturi | Torturi festive |
| C2 | Eclere | Prajituri opărite |
| C3 | Traditionale | Prajituri romanesti |

---

## 4. Forma Normala Boyce-Codd (BCNF)

### Definitie
O relatie este in **BCNF** daca:
- Este in FN3
- Pentru orice dependenta functionala X -> A, X este **cheie candidat**

### Exemplu de relatie care NU respecta BCNF

**Context:** Un angajat poate lucra in mai multe schimburi si poate prepara mai multe tipuri de prajituri. Fiecare schimb are un singur supervizor.

**Tabel: `angajat_schimb_prajitura`** (cheie compusa: angajat_id, schimb_id)

| angajat_id | schimb_id | angajat_nume | angajat_email | supervizor_schimb |
|------------|-----------|--------------|---------------|-------------------|
| A1 | S1 | Ionut Dobre | ionut@fabrica.ro | Maria Stanescu |
| A1 | S2 | Ionut Dobre | ionut@fabrica.ro | Alexandru Munteanu |
| A2 | S1 | Ana Vasilescu | ana@fabrica.ro | Maria Stanescu |
| A3 | S2 | Mihai Florea | mihai@fabrica.ro | Alexandru Munteanu |

**Problema:**
- Cheia compusa: (angajat_id, schimb_id)
- `schimb_id` -> `supervizor_schimb` (fiecare schimb are un supervizor fix)
- DAR `schimb_id` NU este cheie candidat (nu determina unic un rand)

### Normalizare la BCNF

**Tabel: `angajati`**
| angajat_id | angajat_nume | angajat_email |
|------------|--------------|---------------|
| A1 | Ionut Dobre | ionut@fabrica.ro |
| A2 | Ana Vasilescu | ana@fabrica.ro |
| A3 | Mihai Florea | mihai@fabrica.ro |

**Tabel: `schimburi`**
| schimb_id | supervizor_schimb |
|-----------|-------------------|
| S1 | Maria Stanescu |
| S2 | Alexandru Munteanu |

**Tabel: `angajat_schimb`**
| angajat_id | schimb_id |
|------------|-----------|
| A1 | S1 |
| A1 | S2 |
| A2 | S1 |
| A3 | S2 |

---

## 5. Forma Normala 4 (FN4)

### Definitie
O relatie este in **FN4** daca:
- Este in BCNF
- Nu contine **dependente multivaloare independente**

### Exemplu de relatie care NU respecta FN4

**Context:** Un furnizor poate livra mai multe ingrediente SI poate deservi mai multe locatii ale fabricii. Ingredientele si locatiile sunt independente intre ele.

**Tabel: `furnizor_ingrediente_locatii`**

| furnizor_id | ingredient | locatie |
|-------------|------------|---------|
| F1 | Faina | Bucuresti |
| F1 | Faina | Brasov |
| F1 | Zahar | Bucuresti |
| F1 | Zahar | Brasov |
| F2 | Oua | Cluj |
| F2 | Lapte | Cluj |

**Problema - Dependente multivaloare:**
- `furnizor_id` ->> `ingredient` (un furnizor -> mai multe ingrediente)
- `furnizor_id` ->> `locatie` (un furnizor -> mai multe locatii)
- Cele doua sunt **independente** intre ele

**Anomalii:**
- Pentru a pastra consistenta, trebuie toate combinatiile (F1 are 2 ingrediente x 2 locatii = 4 randuri)
- Redundanta masiva
- Daca F1 adauga un nou ingredient, trebuie adaugat pentru toate locatiile

### Normalizare la FN4

**Tabel: `furnizor_ingrediente`**
| furnizor_id | ingredient |
|-------------|------------|
| F1 | Faina |
| F1 | Zahar |
| F2 | Oua |
| F2 | Lapte |

**Tabel: `furnizor_locatii`**
| furnizor_id | locatie |
|-------------|---------|
| F1 | Bucuresti |
| F1 | Brasov |
| F2 | Cluj |

---

## Nota
Schema noastra actuala pentru Fabrica de Prajituri este deja normalizata (respecta FN3/BCNF) deoarece:
- Toate atributele sunt atomice (FN1)
- Nu exista dependente partiale - fiecare tabel are cheie primara simpla (FN2)
- Nu exista dependente tranzitive - datele categoriilor, furnizorilor, clientilor sunt in tabele separate (FN3)
- Tabelele asociative (reteta_ingrediente, comanda_prajituri, angajat_prajituri) sunt separate corect
