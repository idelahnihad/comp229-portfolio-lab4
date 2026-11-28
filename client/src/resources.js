const required = (label) => ({ required: `${label} is required.` });

function formatCompletionDate(value) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-CA', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

const emailRules = {
  ...required('Email'),
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' },
};

const personFields = [
  { name: 'firstname', label: 'First name', rules: required('First name'), sm: 6 },
  { name: 'lastname', label: 'Last name', rules: required('Last name'), sm: 6 },
  { name: 'email', label: 'Email', type: 'email', rules: emailRules },
];

export const resources = {
  contacts: {
    endpoint: '/api/contacts',
    singular: 'contact',
    title: 'Contacts',
    eyebrow: 'Portfolio directory',
    description: 'Store and manage contact details submitted through the portfolio.',
    defaults: { firstname: '', lastname: '', email: '', message: '' },
    fields: [
      ...personFields,
      { name: 'message', label: 'Message', multiline: true, rows: 4 },
    ],
    recordTitle: (record) => `${record.firstname} ${record.lastname}`,
    details: [
      { label: 'Email', value: (record) => record.email },
      { label: 'Message', value: (record) => record.message || 'No message provided.' },
    ],
  },
  education: {
    endpoint: '/api/education',
    singular: 'qualification',
    title: 'Education & Qualifications',
    eyebrow: 'Academic background',
    description: 'Qualifications are persisted in MongoDB and managed through protected APIs.',
    defaults: { title: '', firstname: 'Nihad', lastname: 'Idelah', email: '', completion: '', description: '' },
    fields: [
      { name: 'title', label: 'Qualification title', rules: required('Title') },
      ...personFields,
      { name: 'completion', label: 'Completion date', type: 'date', rules: required('Completion date'), sm: 6 },
      { name: 'description', label: 'Description', rules: required('Description'), multiline: true, rows: 4 },
    ],
    recordTitle: (record) => record.title,
    details: [
      { label: 'Completed', value: (record) => formatCompletionDate(record.completion) },
      { label: 'Description', value: (record) => record.description },
      { label: 'Contact', value: (record) => record.email },
    ],
  },
  projects: {
    endpoint: '/api/projects',
    singular: 'project',
    title: 'Projects',
    eyebrow: 'Selected work',
    description: 'A project catalogue backed by CRUD operations and role-based access control.',
    defaults: { title: '', firstname: 'Nihad', lastname: 'Idelah', email: '', completion: '', description: '' },
    fields: [
      { name: 'title', label: 'Project title', rules: required('Title') },
      ...personFields,
      { name: 'completion', label: 'Completion date', type: 'date', rules: required('Completion date'), sm: 6 },
      { name: 'description', label: 'Description', rules: required('Description'), multiline: true, rows: 4 },
    ],
    recordTitle: (record) => record.title,
    details: [
      { label: 'Completed', value: (record) => formatCompletionDate(record.completion) },
      { label: 'Description', value: (record) => record.description },
      { label: 'Contact', value: (record) => record.email },
    ],
  },
};
