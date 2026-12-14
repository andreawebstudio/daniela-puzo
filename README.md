# Sito one-page — Daniela Puzo

Sito statico (HTML + CSS + JS vanilla, nessuna libreria) pubblicato su Vercel.

```
index.html            sezioni: Hero, Chi sono, A chi mi rivolgo, Approccio, Servizi,
                      Lezioni, Come funziona, Dove ricevo, FAQ, Contatti
css/style.css         design system (sfondi #FFFFFF / #BFC9CE / #627A88, accenti #2F282C)
js/main.js            menu mobile, FAQ, timeline animata, validazione form
api/contact.js        funzione serverless Vercel per il form (validazione + antispam)
assets/img/           foto originali di Daniela
privacy-policy.html   bozza con campi [da completare]
cookie-policy.html    nessun cookie non tecnico → nessun banner
robots.txt, sitemap.xml
```

## Attivare il form contatti

Il form invia a `/api/contact`. Finché non sono configurate le variabili, la funzione
risponde "modulo non ancora attivo" e **non** mostra conferme di invio.

In Vercel → Project → Settings → Environment Variables:

| Variabile        | Valore                                                       |
|------------------|--------------------------------------------------------------|
| `RESEND_API_KEY` | chiave API di [Resend](https://resend.com)                   |
| `CONTACT_TO`     | email confermata di Daniela                                  |
| `CONTACT_FROM`   | mittente verificato, es. `Sito Daniela Puzo <noreply@dominio.it>` |

Poi rifare il deploy.

## Da completare prima del lancio

1. **Dove ricevo**: inserire gli indirizzi confermati di Total Studio Milano e YP Trainer
   (elementi `.place-address` con `data-todo="indirizzo"` in `index.html`).
2. **Lezioni**: sostituire il player segnaposto con il video di presentazione e le tre
   schede "Titolo videolezione" con titoli, durate e copertine reali.
3. **Dominio**: sostituire `DOMINIO` in `robots.txt` e `sitemap.xml`, attivare `<link rel="canonical">`.
4. **Contenuti da confermare con Daniela**: titoli di studio e certificazioni, dati fiscali (footer).
5. **Privacy Policy**: completare i campi evidenziati e farla verificare.
6. **Font**: per il GDPR si consiglia il self-hosting di Manrope e DM Sans al posto di Google Fonts.
7. **Foto hero**: l'immagine attuale è 602 px di larghezza; per schermi grandi serve
   una versione ad alta risoluzione (almeno 1920 px).
