# CASH COUNT PRO – Professional Edition

Aplikacion personal PWA për evidencën e ndërrimit si kamarier.

## Funksionet
- Numërim manual i bankënotave dhe monedhave euro.
- Fotografim nga kamera ose galeria si referencë lokale.
- Evidencë e pranimit të ndërrimit (para në kuletë dhe pazar i pranuar).
- Regjistrim i kuponëve fiskalë të papaguar, me tavolinë/numër, artikuj, shumë dhe status pagese.
- Evidencë e dorëzimit, bakshishit të mbajtur dhe diferencës.
- Histori, raporte, eksport CSV, printim/PDF dhe backup JSON.
- IndexedDB për ruajtjen lokale; nuk kërkon API me pagesë.

## Nisja në Windows 11
1. Ekstrakto ZIP-in.
2. Hape dosjen në Visual Studio Code.
3. Instalo/aktivizo Live Server.
4. Kliko `Go Live`.
5. Për instalim PWA në Android, hape adresën HTTPS të aplikacionit në Chrome dhe zgjidh Install app.

## Kufizimet e njohjes me kamerë
Fotografia ruhet vetëm si referencë në këtë pajisje. Numërimi automatik i prerjeve nuk është aktiv sepse kërkon model Computer Vision të trajnuar dhe testuar posaçërisht me bankënota/monedha euro. Numërimi manual mbetet funksional pa internet.

## Privatësia dhe backup
Të dhënat ruhen lokalisht në IndexedDB. Eksporto kopjen rezervë JSON rregullisht dhe ruaje në vend të sigurt. Fshirja e të dhënave të shfletuesit mund t'i largojë regjistrimet nëse nuk ke backup.

## Testim
Para përdorimit real, bëj një ndërrim provë: regjistro pranimin, shto një kupon të papaguar, shënoje të paguar, bëj numërim, regjistro dorëzimin dhe kontrollo diferencën.
