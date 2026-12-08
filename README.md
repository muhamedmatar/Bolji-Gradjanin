# Bolji Građanin

Studentska, informativna aplikacija o izborima u BiH, javnim obećanjima i političkim programima. Služi za učenje i poređenje; ne daje preporuku za glasanje.

## Pokretanje

Potrebni su Node.js i npm. Iz ove fascikle pokreni:

```sh
npm install
npm run dev
```

Otvori Vite adresu, obično `http://localhost:5173`. Za pregled na telefonu pokreni `npm run dev -- --host 0.0.0.0`, pronađi lokalnu IP adresu računara (`ipconfig getifaddr en0` na macOS-u) i na telefonu otvori `http://IP-ADRESA:5173` dok su oba uređaja na istoj Wi-Fi mreži. `Ctrl+C` zaustavlja server.

Za statičku izgradnju pokreni `npm run build`; rezultat se nalazi u `dist/`.

## Struktura aplikacije

- `src/main.jsx` pokreće React i Tailwind.
- `src/App.jsx` drži aktivnu stranicu i stanje mobilnog menija pomoću `useState`.
- `src/components/Header.jsx` i `src/components/SourceList.jsx` su dijeljeni prikazni elementi.
- `src/pages/` sadrži Početnu, Izborno obrazovanje, Politički kompas i Praćenje obećanja.
- `data/*.json` sadrži sadržaj odvojeno od interfejsa.
- `src/index.css` učitava Tailwind i postavlja vidljiv fokus tastature.
- `legacy.html`, `app.js` i `styles.css` čuvaju raniju verziju kao rezervnu kopiju; aktivna aplikacija je React verzija na `index.html`.

## Stanje i kviz

Aplikacija koristi obične React komponente i `useState`, bez rutera ili globalnog upravljanja stanjem. Odgovori kviza su kontrolisani prema indeksu pitanja. Zato se oznaka odabira prikazuje samo ako je odgovor sačuvan za trenutno pitanje; pri prelasku na novo pitanje stari odgovor ne izgleda kao da je izabran za novo. Povratak na pitanje namjerno prikazuje raniji odgovor, koji se može promijeniti.

Kviz prosječuje odgovore na dvije ose i poredi ih s ručno procijenjenim tačkama javnih programa. Blizina se računa euklidskom udaljenošću. Procenat blizine nije vjerovatnoća slaganja. Podatak o ispunjenosti obećanja prikazan je odvojeno i ne utiče na rezultat kviza.

## Izvori i ograničenja

Izborni vodič i izvori/datumi nalaze se u `data/education.json`. Informacije zavise od mjesta i izbornog ciklusa; vodič upućuje na CIK BiH za aktuelnu provjeru biračkog mjesta i uputstava.

Kviz i izvori javnih programa nalaze se u `data/quiz.json`. Stranačke koordinate i kratki sažeci ručno su unesene procjene projektnog tima, a ne zvanično mjerenje stavova. Uzorak nije pregled svih stranaka.

Praćenje obećanja nalazi se u `data/promises.json` i odnosi se na evidentirana obećanja stranaka u Vijeću ministara BiH za mandat 2022–2026. Osnovni procenat je `(potpuno ispunjena + ispunjena većim dijelom) / sva praćena obećanja × 100`. Kumulativni prikazi dodatno sabiraju djelimično ispunjena, odnosno obećanja s bilo kakvim napretkom. Brojevi su ručno uneseni iz izvora Istinomjera, čija metodologija i ograničenja su navedeni uz prikaz.

Početni sadržaj u JSON fajlovima ostaje studentski prototip i treba ga redovno provjeravati. Aplikacija jasno prikazuje izvore, datume i metodološke napomene; ako podatak nije dostupan, ne treba izvoditi rezultat za stranku.
