# DockerCreatorPro

[![Versione](https://img.shields.io/badge/versione-1.0.2-blue)](https://github.com/alexmyfile/DockerCreatorPro)
[![Windows](https://img.shields.io/badge/Windows-10%20%7C%2011-0078D6)](https://www.microsoft.com/windows)
[![Python](https://img.shields.io/badge/Python-%E2%89%A53.12-3776AB)](https://www.python.org/)
[![Licenza](https://img.shields.io/badge/licenza-GPL--3.0-blue)](LICENSE)

> **Created by Alex Lignola**  
> **Copyright © 2026 Alex Lignola**  
> **License: GNU General Public License v3.0 (GPL-3.0)**

---

**DockerCreatorPro** è una piattaforma avanzata e intuitiva progettata per automatizzare l'intero ciclo di vita dei container Docker, partendo dal codice sorgente locale fino al deployment su server **ZimaOS** e ambienti self-hosted CasaOS/Docker.

L'applicazione elimina la necessità di digitare complessi comandi da riga di comando per la compilazione di immagini, il salvataggio in formato `.tar`, il trasferimento SSH/SCP sicuro e l'integrazione con la Dashboard di ZimaOS.

---

## 🌟 Caratteristiche Principali

- **Verifica Docker Desktop su Windows 10/11**:
  - Controllo in tempo reale dello stato del demone Docker, del motore WSL2 e delle risorse di sistema allocate.
- **Creazione e Compilazione Guidata in 4 Passaggi**:
  - **Fase 1: Sorgenti & Runtime**: Selezione del framework (FastAPI, Python Flask, Node.js Express, Go, Rust, PHP, Java Spring, Nginx statico) con template Dockerfile multi-stage ottimizzati.
  - **Fase 2: Compilazione & Esportazione .TAR**: Build locale automatica e salvataggio dell'immagine in archivio `.tar` con cartella predefinita ZimaOS: `/AppData/Docker/`.
  - **Fase 3: Trasferimento SSH / SCP**: Connessione rapida tramite stringa SSH (`ssh user@host`), test diagnostico di raggiungibilità e trasferimento sicuro del file `.tar` nella directory `/AppData/Docker/`.
  - **Fase 4: Deployment & Clean Rebuild ZimaOS**: Pulizia preventiva automatica di vecchi container e layer obsoleti, caricamento remoto con `docker load`, avvio dei servizi e rilascio immediato del link alla Dashboard ZimaOS.
- **Terminale Integrato dei Log in Tempo Reale**:
  - Visualizzazione in streaming di tutti i comandi CLI eseguiti in background (SSH, SCP, Docker build, Docker save, Compose up) con filtraggio ed esportazione dei log.
- **Dashboard di Monitoraggio Container**:
  - Supervisione di CPU %, RAM utilizzata, traffico di rete RX/TX, tempo di uptime, visualizzazione output stdout e comandi rapidi di gestione (Riavvia, Arresta, Ricostruisci).
- **Generatore Eseguibile Windows (.EXE)**:
  - Script `GeneraExe.py` incluso per creare un eseguibile standalone `.exe` per Windows 10/11 con controllo preliminare di Docker Desktop.
- **Pipeline CI/CD GitHub Actions**:
  - Generazione automatica del file di workflow `.github/workflows/docker-build-zimaos.yml` per build automatica e trigger webhook su ZimaOS.
- **Integrazioni Esterne**:
  - Supporto per autenticazione **OAuth 2.0**, persistenza dati con **PostgreSQL** e ottimizzazione cache query con **Redis**.

---

## 🚀 Requisiti di Sistema

- **Sistema Operativo**: Windows 10/11, macOS, o Linux.
- **Node.js**: versione 18+ LTS.
- **Docker Desktop** (con motore WSL2 su Windows) oppure Docker Engine su Linux.
- **Python 3.9+** (opzionale, solo per la generazione del file `.exe` con `GeneraExe.py`).

---

## 📦 Installazione e Avvio Rapido

1. **Clona il repository**:
   ```bash
   git clone https://github.com/alexmyfile/DockerCreatorPro.git
   cd DockerCreatorPro
   ```

2. **Installa le dipendenze**:
   ```bash
   npm install
   ```

3. **Avvia l'ambiente di sviluppo**:
   ```bash
   npm run dev
   ```
   L'applicazione sarà accessibile su `http://localhost:3000`.

4. **Compilazione per la produzione**:
   ```bash
   npm run build
   npm start
   ```

---

## 🛠️ Generazione Eseguibile Windows (.exe)

Per creare il file eseguibile standalone per Windows 10/11:

1. Installa i requisiti Python:
   ```bash
   pip install pyinstaller psutil eel requests
   ```

2. Esegui lo script:
   ```bash
   python GeneraExe.py
   ```

3. Troverai l'eseguibile compilato in:
   `dist_exe/DockerCreatorPro.exe`

---

## 📁 Struttura del Progetto

```text
├── .gitignore              # Configurazione esclusione file Git
├── LICENSE                 # GNU General Public License v3.0 (GPL-3.0)
├── README.md               # Documentazione del progetto
├── GeneraExe.py            # Script Python per generare l'eseguibile .exe
├── metadata.json           # Metadati dell'applicazione
├── package.json            # Dipendenze e script npm
├── server.ts               # Backend Express con API Docker, SSH e container metrics
├── src/
│   ├── App.tsx             # Componente principale
│   ├── components/         # Componenti dell'interfaccia (Step 1-4, Terminale, Monitoring, Modali)
│   ├── data/               # Template Dockerfile e configurazioni runtime
│   └── types.ts            # Definizioni TypeScript
└── Codex_Work/             # Materiale locale/generato escluso da Git
```

---

## 🔒 Cartella Codex_Work/

Tutti i file personali, annotazioni private, credenziali temporanee di test, dipendenze locali e artefatti di build vanno inseriti nella cartella Codex_Work/.
Questa cartella è inserita nel .gitignore e non verrà caricata su GitHub.

---

## Screenshot

![Schermata principale](ScreenShot/ScreenShot1.png)

![Pipeline di deployment](ScreenShot/ScreenShot2.png)

<table>
  <tr>
    <td><img src="ScreenShot/ScreenShot3.png" alt="Screenshot 3"></td>
    <td><img src="ScreenShot/ScreenShot4.png" alt="Screenshot 4"></td>
  </tr>
  <tr>
    <td><img src="ScreenShot/ScreenShot5.png" alt="Screenshot 5"></td>
    <td><img src="ScreenShot/ScreenShot6.png" alt="Screenshot 6"></td>
  </tr>
</table>

## Materiale escluso da GitHub

I file personali, temporanei, dipendenze installate e artefatti generati vengono conservati nella cartella Codex_Work/, esclusa da Git tramite .gitignore.

## 📄 Licenza

Questo progetto è distribuito sotto licenza **GNU GENERAL PUBLIC LICENSE Version 3, 29 June 2007**.  
Consulta il file [LICENSE](LICENSE) per tutti i dettagli legali.

---

**Created by Alex Lignola**  
**Copyright © 2026 Alex Lignola**
