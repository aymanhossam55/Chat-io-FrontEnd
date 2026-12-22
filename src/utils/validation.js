import Joi from "joi";

export const emailSchema = Joi.string()
  .trim()
  .email({ tlds: { allow: false } })
  .required();

export const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(/[a-z]/)
  .pattern(/[A-Z]/)
  .pattern(/[0-9]/)
  .pattern(/[^A-Za-z0-9]/)
  .required();

export const registerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required(),
  username: Joi.string().trim().pattern(/^[a-zA-Z0-9_.-]+$/).min(3).max(30).required(),
  email: emailSchema,
  phone: Joi.string()
    .trim()
    .pattern(/^01[0125][0-9]{8}$/)
    .required(),
  password: passwordSchema,
  confirmPassword: Joi.string().valid(Joi.ref("password")).required()
    .messages({ "any.only": "Passwords do not match" })
});

export const verificationSchema = Joi.object({
  email: emailSchema,
  verificationCode: Joi.string().trim().length(6).required()
    .messages({ "string.length": "Verification code must be 6 characters" })
});

export const updateUserSchema = Joi.object({
  name: Joi.string().trim().min(2).max(60).required(),
  username: Joi.string().trim().alphanum().min(3).max(30).required(),
  email: emailSchema,
  phone: Joi.string().trim().pattern(/^01[0125][0-9]{8}$/).allow("").required(),
  _id: Joi.string().required(),
  createdAt: Joi.any(),
  updatedAt: Joi.any(),
  avatar: Joi.string().allow("").optional(),
  __v: Joi.number().optional()
}).unknown(true);

export function validateWithSchema(schema, value) {
  const { error, value: validatedValue } = schema.validate(value, {
    abortEarly: false,
    convert: false
  });

  if (!error) return { value: validatedValue, errors: [], fieldErrors: {} };

  const fieldErrors = {};
  const errors = error.details.map((detail) => {
    const field = detail.path?.[0];
    const message = detail.message.replace(/^"[^"]+"\\s*/, "");
    if (field) fieldErrors[field] = message;
    return message;
  });

  return { value: null, errors, fieldErrors };
}
