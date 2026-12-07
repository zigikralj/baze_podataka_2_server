import dotenv from 'dotenv';
import express, { Request, Response } from 'express';
import cors from 'cors';

// Učitava promenljive okruženja iz .env fajla (ako postoji)
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

/**
 * Učitava dozvoljene CORS domene iz promenljive okruženja `CORS_ORIGIN`
 * (vrednosti odvojene zarezom, npr. `http://localhost:3000,https://korisnik.github.io`).
 * Za GitHub Pages navodi se samo osnovni origin (`https://<username>.github.io`),
 * bez putanje repozitorijuma i bez završne kose crte.
 * Ako `CORS_ORIGIN` nije postavljen ili je prazan, vraća `{}` (dozvoljeni svi domeni za lokalno testiranje).
 */
function getCorsOptions(): cors.CorsOptions {
  const rawOrigins = process.env.CORS_ORIGIN;
  if (!rawOrigins || !rawOrigins.trim()) {
    return {};
  }

  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return allowedOrigins.length > 0 ? { origin: allowedOrigins } : {};
}

// Omogućava CORS zahteve sa dozvoljenih domena (npr. sa frontend aplikacije na GitHub Pages)
app.use(cors(getCorsOptions()));

// Omogućava parsiranje JSON tela zahteva (req.body)
app.use(express.json());

/**
 * Obrada zahteva za korensku rutu (GET /).
 * Potvrđuje da je API server pokrenut i dostupan.
 */
function handleRoot(_req: Request, res: Response): void {
  res.json({ message: 'API is running' });
}

/**
 * Obrada zahteva za proveru stanja servera (GET /health).
 * Render koristi ovu rutu da automatski proveri da li je server zdrav i spreman za rad.
 */
function handleHealth(_req: Request, res: Response): void {
  res.json({ status: 'ok' });
}

/**
 * Primer rute za pozdrav (GET /hello).
 * Prima opcioni query parametar `name` (npr. /hello?name=Marko) i vraća JSON poruku.
 * Ako parametar `name` nije prosleđen ili je prazan, podrazumevano koristi vrednost "World".
 */
function handleHello(req: Request, res: Response): void {
  const rawName = typeof req.query.name === 'string' ? req.query.name.trim() : '';
  const name = rawName || 'World';

  res.json({ message: `Hello, ${name}!` });
}

// Registracija ruta na Express aplikaciji
app.get('/', handleRoot);
app.get('/health', handleHealth);
app.get('/hello', handleHello);

/**
 * Pokreće HTTP server na portu definisanom u promenljivoj `PORT`.
 * Na Render platformi `PORT` se automatski prosleđuje kroz okruženje, dok je lokalno podrazumevano 5000.
 */
function startServer(): void {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
