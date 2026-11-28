import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { errorHandler, notFound } from './middleware/errors.js';
import { Contact } from './models/Contact.js';
import { Education } from './models/Education.js';
import { Project } from './models/Project.js';
import authRoutes from './routes/auth.routes.js';
import { resourceRouter } from './routes/resource.routes.js';
import { contactRules, educationRules, projectRules } from './validation/rules.js';

const app = express();
const origins = config.clientOrigin.split(',').map((origin) => origin.trim());

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  }),
);
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'Portfolio API is running.' });
});
app.use('/auth', authRoutes);
app.use('/api/contacts', resourceRouter(Contact, 'contact', contactRules));
app.use('/api/education', resourceRouter(Education, 'education', educationRules));
app.use('/api/projects', resourceRouter(Project, 'project', projectRules));

const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
app.use(['/auth', '/api'], notFound);
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y' }));
app.use('/assets', notFound);
app.use(express.static(dist, { index: false }));
app.get(/^(?!.*\.[^/]+$).*/, (req, res, next) => {
  if (!req.accepts('html')) return next();
  res.sendFile('index.html', { root: dist, headers: { 'Cache-Control': 'no-cache' } }, (error) => {
    if (error?.code === 'ENOENT') return next();
    if (error) next(error);
  });
});

app.use(notFound);
app.use(errorHandler);

export default app;
