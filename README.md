# Kotoba — studio giapponese

Quaderno di ripasso personale per usare tra una lezione settimanale e l'altra. Avvia sessioni brevi senza dover scegliere una lezione, concentrati su un argomento o consulta l'archivio degli appunti come riferimento. React + Vite; nessun backend, account o chiave API. Progressi e tema vengono salvati localmente nel browser.

## Avvio locale

```sh
npm install
npm run dev
```

Vite stampa l'indirizzo locale (di default http://localhost:5173).

## Build e deploy

```sh
npm run build
npm run preview
```

La build statica è in `dist/`. Su Vercel selezionare **Vite**, comando build `npm run build`, directory output `dist`; non serve un server applicativo. Il repository GitHub è collegato a Vercel: i push su `main` attivano una nuova build di produzione. Tutti gli URL di deploy richiedono l'accesso Vercel del progetto.

## Materiale

`study-data.js` contiene il modello dati curato a partire dalle schede di grammatica, vocabolario, kanji e verbi. Gli appunti completi delle lezioni vengono inclusi nella build e consultati dalla sezione Lezioni. Le nuove note richiedono un aggiornamento manuale di questi dati. Le sessioni danno priorità alle schede nuove e a quelle la cui data di ripasso è arrivata; il punteggio resta nel browser corrente.
