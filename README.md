# Bolji Građanin

Studentska aplikacija za upoznavanje izbora u BiH, poređenje javnih obećanja i istraživanje političkih stavova. Rezultati kviza služe informisanju i ne preporučuju za koga glasati.

## Pokretanje

Potrebni su Node.js i npm. U fascikli projekta pokreni

```sh
npm install
npm run dev
```

Otvori http://localhost:5174/. Za pregled na telefonu na istoj Wi-Fi mreži pokreni `npm run dev -- --host 0.0.0.0` i otvori adresu računara na portu 5174. Na macOS-u lokalnu adresu možeš dobiti naredbom `ipconfig getifaddr en0`. Server zaustavljaš sa `Ctrl+C`.

## Build i testovi

```sh
npm run build
node --test tests/compass.test.js
```

Izgrađena aplikacija nalazi se u `dist/`.

## Struktura

- `src/pages/` sadrži početnu, izborno obrazovanje, kompas i praćenje obećanja.
- `src/components/` sadrži zajedničku navigaciju, ikone i prikaz izvora.
- `src/utils/compass.js` računa pozicije i podudaranje iz odgovora.
- `src/i18n/` sadrži bosansko-engleski prikaz i prevode.
- `data/` sadrži lokalne podatke i izvore.
- `tests/` sadrži testove računanja kompasa.

Aplikacija koristi React, Vite i Tailwind. Podaci su ručno održavani. Procjene stavova stranaka nisu zvanični odgovori stranaka. Podudaranje se računa po zajedničkim odgovorima, dok se rezultati praćenja obećanja prikazuju odvojeno.
