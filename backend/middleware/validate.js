const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const postSchema = Joi.object({
  title: Joi.string().min(3).max(150).required(),
  content: Joi.string().min(10).required(),
  excerpt: Joi.string().max(300).allow(""),
  tags: Joi.array().items(Joi.string()).max(10),
  coverImage: Joi.string().uri().allow(""),
  isPublished: Joi.boolean(),
});

const postUpdateSchema = Joi.object({
  title: Joi.string().min(3).max(150),
  content: Joi.string().min(10),
  excerpt: Joi.string().max(300).allow(""),
  tags: Joi.array().items(Joi.string()).max(10),
  coverImage: Joi.string().uri().allow(""),
  isPublished: Joi.boolean(),
}).min(1);

const commentSchema = Joi.object({
  content: Joi.string().min(1).max(1000).required(),
  parentComment: Joi.string().allow(null, ""),
});

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({ success: false, errors: error.details.map((d) => d.message) });
  }
  next();
};

module.exports = { validate, registerSchema, loginSchema, postSchema, postUpdateSchema, commentSchema };
