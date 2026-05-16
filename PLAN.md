# X32 KI Scene Manager — Gesamtplan

## Vision
Eine Web-App (+ Mac-Desktop-Download) die per eigener, lokal laufender KI
Behringer X32 Szenen aus natürlichsprachigen Beschreibungen generiert.
Keine externe KI-API — das Modell läuft lokal im Backend.

---

## Tech Stack

| Schicht | Technologie | Warum |
|---|---|---|
| Frontend | Next.js 15 (React) | Web + Electron-Wrapper in einem |
| Desktop | Electron | Mac-App ohne App Store |
| Backend | Next.js API Routes + Node.js | Alles in einem Repo |
| Datenbank | PostgreSQL + Prisma ORM | User, Folder, Scenes |
| Auth | NextAuth.js | Login/Register, Sessions |
| KI-Modell | Fine-tuned GPT-2 / Mistral (lokal via Ollama) | Kein externer API-Call |
| KI-Training | Python + PyTorch + Hugging Face Transformers | Eigenes Training-Pipeline |
| Datei-Storage | Lokal + S3-kompatibel (MinIO) | Szenen-Dateien |
| Styling | Tailwind CSS + shadcn/ui | Modern, schnell |
| Desktop Build | electron-builder | .dmg Download für Mac |

---

## Projektstruktur

```
x32-ki/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Login, Register
│   ├── (dashboard)/        # Hauptapp: Ordner, Szenen, KI
│   └── api/                # Backend API Routes
├── components/             # React UI Komponenten
├── lib/                    # Prisma, Auth, Utils
├── prisma/                 # DB Schema + Migrations
├── electron/               # Electron Main Process
├── ai/                     # KI-Modell & Training
│   ├── data/               # Rohe X32 Szenen (Trainingsdaten)
│   ├── training/           # Python Training Scripts
│   └── model/              # Trainiertes Modell
├── x32/                    # X32 Scene Parser & Validator
└── public/                 # Assets, Download-Links
```

---

## Phasen

### Phase 1: Foundation (Tag 1–2) ← WIR SIND HIER
- Next.js + Electron Setup
- DB Schema (User, Folder, Scene)
- Auth (Register/Login)
- Basis-UI Shell (Layout, Navigation)
- X32 Scene Format Parser (lesen/schreiben)

### Phase 2: Scene Management (Tag 3–4)
- Ordner-System (erstellen, umbenennen, löschen)
- Szenen-CRUD (speichern, bearbeiten, löschen)
- Externe Szenen importieren (.scn Upload)
- Szenen-Vorschau (Parameter anzeigen)
- Export (Download als .scn)

### Phase 3: KI-Entwicklung (Tag 5–9)
- X32 Szenen Datensatz aufbauen (200–500 Beispiele)
- Datenformat definieren (Prompt → Szene)
- Fine-Tuning Pipeline (Python, Hugging Face)
- Modell trainieren + evaluieren
- Ollama Integration (lokales Serving)
- Validierung: generierte Szenen gegen X32-Spec prüfen

### Phase 4: KI-Integration (Tag 10–12)
- KI-Chat UI in der App
- Prompt → Szene-Generierung
- Szene direkt in Ordner speichern
- Fehlerbehandlung (ungültige Szenen korrigieren)
- Iteratives Verfeinern (User kann nachbessern)

### Phase 5: Polish & Deployment (Tag 13–16)
- Responsive Design + Dark Mode
- Website (Landing Page + Download-Seite)
- Electron .dmg Build für Mac
- Auto-Updater
- Produktions-Deployment (Vercel/VPS)

---

## X32 Scene Format (Wichtig!)

X32 `.scn` Dateien sind text-basiert. Beispiel-Struktur:
```
/ch/01/config/name "Vocals"
/ch/01/mix/fader 0.75
/ch/01/mix/pan 0
/ch/01/eq/1/type 3
/ch/01/eq/1/f 1000
/ch/01/eq/1/g 3.0
/ch/01/gate/on ON
/ch/01/dyn/on ON
...
```
Der Parser muss diese Syntax lesen UND schreiben können.
Die KI lernt, genau diese Syntax zu erzeugen.

---

## KI-Strategie (kein externer API-Call!)

1. **Trainingsdaten sammeln:** Echte X32 Szenen + handgeschriebene Beschreibungen
2. **Format:** `{"prompt": "Live-Band mit 4 Gesangsmikros, Rock-Sound", "scene": "/ch/01/..."}`
3. **Modell:** GPT-2 small fine-tuned ODER Mistral 7B via Ollama (lokal)
4. **Serving:** Ollama läuft lokal im Electron-App oder auf Self-Hosted Server
5. **Validierung:** Jede generierte Szene wird gegen X32-Schema validiert bevor sie gespeichert wird

---

## Meilensteine

- [ ] Tag 2: App läuft lokal, Login funktioniert
- [ ] Tag 4: Szenen können importiert/gespeichert/organisiert werden
- [ ] Tag 9: KI generiert erste (einfache) funktionierende Szenen
- [ ] Tag 12: KI voll integriert, End-to-End Test bestanden
- [ ] Tag 16: Website live, Mac-App downloadbar
