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
npm run typecheck
npm run build
npm run preview
```

Il progetto è scritto in TypeScript strict e la build esegue il controllo dei tipi prima di generare gli asset statici in `dist/`. Su Vercel selezionare **Vite**, comando build `npm run build`, directory output `dist`; non serve un server applicativo. Il repository GitHub è collegato a Vercel: i push su `main` attivano una nuova build di produzione. Tutti gli URL di deploy richiedono l'accesso Vercel del progetto.

## Test E2E

```sh
npm run test:e2e
```

La suite usa Chrome installato, avvia Vite sulla porta 4173 e controlla i flussi principali su desktop e su una viewport mobile.

## Architettura

- `main.tsx`: avvio React, router e configurazione Motion.
- `app/`: bootstrap e risoluzione delle route; `App` compone lo stato con la vista corrente.
- `views/`: schermate di pagina (`LandingView`, studio, esercitazione, argomenti, lezioni e impostazioni); `components/` contiene elementi riutilizzabili.
- `logic/`: curriculum, risposte e parsing degli appunti; `logic/state/` contiene stato di apprendimento, azioni, persistenza e preferenze del tema.
- `data/`: contenuti, tipi di dominio, note e identificatori stabili delle schede.
- `themes/`: definizioni e tipi delle palette; `styles/` raccoglie gli stili globali.

Le viste ricevono dati e callback, senza leggere direttamente lo storage. I contenuti e i tipi di dominio stanno in `data/`; le route e le regole di sessione coordinano i livelli senza introdurre dipendenze dalla UI nelle regole o nei dati.

## Materiale

`data/study-data.ts` contiene le schede e i metadati delle lezioni, tipizzati in `data/domain.ts`. `logic/curriculum.ts` associa le schede alle lezioni e alle fasi di apprendimento. Gli appunti completi in `data/lessons/` vengono inclusi nella build e consultati dalla sezione Lezioni. I gruppi seguono l’ordine della prima lezione in cui compare ogni scheda, con etichette relative di difficoltà. Le lezioni 15 e 26 sono checkpoint di esercizi senza nuovi contenuti. Progressi e sessione restano nel browser corrente; da **Impostazioni → Esporta / importa dati** si possono trasferire con un codice Base64 non cifrato o azzerare il percorso.

Per rendere una traduzione controllabile da **Mostra/Nascondi le traduzioni**, negli appunti si può scrivere `日本語 — italiano` sulla stessa riga oppure `— italiano` su una riga separata. Il secondo formato è utile quando la frase giapponese va a capo o ha una spiegazione più articolata.
