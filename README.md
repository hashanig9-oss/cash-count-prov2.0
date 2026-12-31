# WORLD DOMINION — Faza 1

**Version:** 0.1.0  
**Platforma:** HTML5, CSS3, Vanilla JavaScript, PWA  
**Gjuha e ndërfaqes:** Shqip

## Çfarë përmban kjo fazë

- Ndërfaqe responsive për desktop dhe telefon.
- Panel kryesor strategjik.
- Krijim i profilit të fushatës.
- Zgjedhje e vitit fillestar: 1914, 1939, 1991 ose 2026.
- Kontroll bazë i kohës: pauzë, vazhdo, 1x, 2x, 5x, 10x dhe avancim një ditë.
- Ruajtje lokale e fushatave përmes IndexedDB.
- Kronikë fillestare e ngjarjeve.
- PWA manifest dhe Service Worker për cache të resurseve lokale.

## Nisja në kompjuter

PWA dhe Service Worker kërkojnë `localhost` ose HTTPS. Mos e hap `index.html` drejtpërdrejt me `file://`.

### Me VS Code

1. Shkarko dhe ekstrakto ZIP-in.
2. Hape dosjen e projektit në VS Code.
3. Instalo shtesën **Live Server** nëse nuk e ke.
4. Kliko me të djathtën te `index.html`.
5. Zgjidh **Open with Live Server**.

Alternativë me Node.js:

```bash
npx serve .
```

Pastaj hape adresën lokale që shfaq terminali.

## Publikimi në GitHub

1. Krijo një repository të ri në GitHub, p.sh. `world-dominion`.
2. Ekstrakto ZIP-in në kompjuter.
3. Ngarko përmbajtjen e dosjes në repository, duke përfshirë `index.html`, `styles.css`, `app.js`, `manifest.json`, `sw.js`, `icon.svg` dhe `README.md`.
4. Për GitHub Pages: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
5. Pasi publikimi të përfundojë, hape URL-në HTTPS të GitHub Pages.

## Kufizimet e njohura të Fazës 1

- Harta globale është vendmbajtëse vizuale; harta reale me provinca ndërtohet në Fazën 2.
- Nuk ka ende përzgjedhje reale të shtetit.
- Nuk ka ende ekonomi, luftë, diplomaci apo AI të shteteve.
- Multiplayer nuk është implementuar; do të kërkojë backend/server autoritativ dhe lidhje WebSocket.
- Koha e lojës në këtë fazë është prototip i kontrollit të kohës, jo simulim i plotë ekonomik/ushtarak.
- Service Worker cache-on skedarët lokalë. Fontet e jashtme kërkojnë internet në ngarkimin e parë.
- Ruajtja IndexedDB është lokale në pajisjen/shfletuesin përkatës; nuk sinkronizohet në cloud.

## Struktura e Fazës 1

```text
world-dominion/
├── index.html
├── styles.css
├── app.js
├── manifest.json
├── sw.js
├── icon.svg
└── README.md
```

## Siguria dhe të dhënat

Nuk kërkohen llogari, API keys apo të dhëna personale. Fushatat ruhen në IndexedDB të shfletuesit. Pastrimi i të dhënave të shfletuesit mund t'i fshijë fushatat; përdorimi i backup/export do të shtohet në fazat e ardhshme.

## Versionimi

- `0.1.0` — Themeli PWA, ndërfaqja, krijimi i fushatës dhe ruajtja lokale.
