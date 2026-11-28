import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    firstname: { type: String, required: true, trim: true, maxlength: 60 },
    lastname: { type: String, required: true, trim: true, maxlength: 60 },
    email: { type: String, required: true, lowercase: true, trim: true },
    message: { type: String, trim: true, maxlength: 1000, default: '' },
  },
  { timestamps: true },
);

export const Contact = mongoose.model('Contact', contactSchema);
