import 'dotenv/config';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { initRepository, storageMode } from './repositories';
import adminRoutes from './routes/admin';
import attendanceRoutes from './routes/attendance';
import authRoutes from './routes/auth';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:', 'http:'],
        frameSrc: ["'self'", 'https://www.openstreetmap.org'],
        connectSrc: ["'self'", 'https://*.supabase.co'],
      },
    },
  })
);

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    app: 'LokAbsensi',
    storage_mode: storageMode,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', authRoutes);
app.use('/api', attendanceRoutes);
app.use('/api', adminRoutes);

const assetsDir = path.resolve(process.cwd(), 'assets');
const indexHtmlPath = path.resolve(process.cwd(), 'index.html');
app.use('/assets', express.static(assetsDir));

app.get('*', (req: Request, res: Response) => {
  if (req.path.startsWith('/api/')) {
    res.status(404).json({ error: 'Endpoint API tidak ditemukan.' });
    return;
  }
  res.sendFile(indexHtmlPath);
});

async function bootstrap() {
  try {
    await initRepository();
    app.listen(PORT, () => {
      console.log(`\n  LokAbsensi running on http://localhost:${PORT}`);
      console.log(
        `  Storage Mode: ${
          storageMode === 'supabase'
            ? 'Supabase PostgreSQL (Connected)'
            : 'In-Memory Preview (isi SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY di .env untuk Supabase)'
        }\n`
      );
    });
  } catch (err) {
    console.error('Failed to start LokAbsensi server:', err);
    process.exit(1);
  }
}

bootstrap();
