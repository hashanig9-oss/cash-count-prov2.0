# CASH COUNT PRO – versioni i përditësuar

## Nisja lokale
1. Hap dosjen në Visual Studio Code.
2. Instalo/nis Live Server.
3. Hap `index.html` përmes `http://localhost` (jo `file://`).
4. Në Android, publiko në HTTPS për instalim PWA dhe qasje në kamerë.

## Funksionet
- Numërim manual sipas prerjeve euro.
- Fotografim nga kamera ose galeria; fotografia përpunohet lokalisht dhe nuk dërgohet në API.
- Pranimi i ndërrimit: para në kuletë, pazar i pranuar dhe shënime.
- Kuponë fiskalë të papaguar me tavolinë/numër, përshkrim, shumë dhe status pagese.
- Dorëzimi: para të numëruara, para të dorëzuara, bakshish i mbajtur dhe diferencë.
- Histori, raporte, backup/restore.

## Kufizim i njohjes automatike
Ky version nuk përdor Anthropic API dhe nuk ka pagesë API. Kamera kap foton, por njohja automatike e prerjeve nuk është aktivizuar: kërkon model Computer Vision të trajnuar dhe validuar posaçërisht me fotografi të bankënotave dhe monedhave euro. Deri atëherë, përdoruesi e përdor fotografinë si referencë dhe konfirmon sasitë manualisht. Nuk gjenerohen rezultate të rreme.

Të dhënat ruhen lokalisht në IndexedDB. Bëj backup periodik nga Cilësimet.
