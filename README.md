# Archivio Nazionale Italiano Digitale — sito esplicativo e demo

Sito statico (HTML/CSS/JS, nessuna dipendenza di build) che spiega il progetto e ne simula il funzionamento.

## Avvio in locale

```bash
python3 -m http.server 8765
```

Poi apri http://localhost:8765

## Struttura

- `index.html` — tutte le sezioni del sito
- `css/style.css` — stile
- `js/data.js` — dati: consistenza, regioni (Siav, Allegato 1), filiera, 15 casi d'uso, prime 7 delibere del registro XIX
- `js/main.js` — animazioni, mappa per regioni, calcolatore della scala umana, filiera in 8 passaggi, simulazione di 20 anni, grafo della conoscenza, casi d'uso, costi
- `js/demo.js` — demo "Chiedi al Senato" in 7 passi
- `js/memoriali.js` + `js/memoriali-testi.js` — prova su documenti reali: quattro carte dei Memoriali di Bologna (1405) con traduzioni AI in italiano e inglese
- `assets/memoriali/` — immagini del microfilm (versione web in scala di grigi e miniature)

## Sezioni

1. Il patrimonio · 2. Una vita non basta · 3. Perché adesso · 4. Come funziona (filiera animata) ·
5. Il cantiere nazionale (simulazione 20 anni) · 6. Demo "Chiedi al Senato" · 7. Prova su documenti reali ·
8. L'AI che cita le fonti · 9. Casi d'uso · 10. Il piano e i costi · 11. Impatto · Fonti e glossario

## Note sulla demo

- Il testo latino e i voti vengono dall'edizione Leduc 2004 (Istituto Veneto) del registro XIX, Senato, Deliberazioni miste.
- La pergamena è una ricostruzione grafica, non l'immagine dell'originale. Per la versione pubblica serve una scansione reale dell'ASVe (verificare i diritti).
- Punteggi HTR, traduzioni e risposte dell'assistente sono preimpostati: nessun modello di AI è in esecuzione.
- La simulazione dei 20 anni è illustrativa e usa le ipotesi del documento di progetto (7 mld immagini, 50 cantieri, 42.000 immagini/giorno per cantiere).

## Note sulla prova reale (sezione VII)

- Immagini: microfilm della serie *Ufficio dei Memoriali*, Archivio del Comune (Archivio di Stato di Bologna), anno 1405, fotogrammi 105–108. Prima di una pubblicazione ufficiale verificare con l'Archivio di Stato di Bologna i diritti di riproduzione.
- Le traduzioni sono quelle prodotte dall'AI in una dimostrazione dal vivo, riportate senza correzioni (file .txt originali convertiti in `js/memoriali-testi.js`). I riassunti degli atti e i tre errori segnalati sono redazionali.
