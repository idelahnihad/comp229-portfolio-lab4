import { body } from 'express-validator';

const name = (field, label) =>
  body(field).trim().notEmpty().withMessage(`${label} is required.`).isLength({ max: 60 }).withMessage(`${label} must be 60 characters or fewer.`);

const email = body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail();

export const signupRules = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 80 }),
  email,
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
];

export const signinRules = [email, body('password').notEmpty().withMessage('Password is required.')];

export const contactRules = [
  name('firstname', 'First name'),
  name('lastname', 'Last name'),
  email,
  body('message').optional({ values: 'falsy' }).trim().isLength({ max: 1000 }).withMessage('Message must be 1000 characters or fewer.'),
];

export const educationRules = [
  body('title').trim().notEmpty().withMessage('Title is required.').isLength({ max: 160 }),
  name('firstname', 'First name'),
  name('lastname', 'Last name'),
  email,
  body('completion').isISO8601().withMessage('Enter a valid completion date.').toDate(),
  body('description').trim().notEmpty().withMessage('Description is required.').isLength({ max: 2000 }),
];

export const projectRules = educationRules;
