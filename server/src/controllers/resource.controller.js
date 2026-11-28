import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const allowedFields = {
  contact: ['firstname', 'lastname', 'email', 'message'],
  education: ['title', 'firstname', 'lastname', 'email', 'completion', 'description'],
  project: ['title', 'firstname', 'lastname', 'email', 'completion', 'description'],
};

function pickFields(body, resource) {
  return Object.fromEntries(
    allowedFields[resource]
      .filter((field) => Object.hasOwn(body, field))
      .map((field) => [field, body[field]]),
  );
}

export function resourceController(Model, resource) {
  return {
    list: asyncHandler(async (_req, res) => {
      const records = await Model.find().sort({ createdAt: -1 });
      res.json({ success: true, count: records.length, data: records });
    }),

    get: asyncHandler(async (req, res) => {
      const record = await Model.findById(req.params.id);
      if (!record) throw new AppError(`${resource} record not found.`, 404);
      res.json({ success: true, data: record });
    }),

    create: asyncHandler(async (req, res) => {
      const record = await Model.create(pickFields(req.body, resource));
      res.status(201).json({ success: true, data: record });
    }),

    update: asyncHandler(async (req, res) => {
      const record = await Model.findByIdAndUpdate(req.params.id, pickFields(req.body, resource), {
        new: true,
        runValidators: true,
      });
      if (!record) throw new AppError(`${resource} record not found.`, 404);
      res.json({ success: true, data: record });
    }),

    remove: asyncHandler(async (req, res) => {
      const record = await Model.findByIdAndDelete(req.params.id);
      if (!record) throw new AppError(`${resource} record not found.`, 404);
      res.json({ success: true, message: `${resource} record deleted.`, data: { id: req.params.id } });
    }),
  };
}
