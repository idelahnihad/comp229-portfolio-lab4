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
      return callback(new Error('This origin is not allowed by CORS.'));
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

app.use(notFound);
app.use(errorHandler);

export default app;
