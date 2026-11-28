import { Router } from 'express';
import { signin, signout, signup } from '../controllers/auth.controller.js';
import { validateRequest } from '../middleware/validate.js';
import { signinRules, signupRules } from '../validation/rules.js';

const router = Router();

router.post('/signup', signupRules, validateRequest, signup);
router.post('/signin', signinRules, validateRequest, signin);
router.get('/signout', signout);

export default router;
