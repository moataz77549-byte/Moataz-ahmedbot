
import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test', 'provision').default('development'),
  PORT: Joi.number().default(3000),
  DATABASE_URL: Joi.string().required().description('PostgreSQL database connection URL'),
  REDIS_URL: Joi.string().required().description('Redis connection URL'),
  JWT_SECRET: Joi.string().required().description('JWT secret key for authentication'),
  ADMIN_EMAIL: Joi.string().email().required().description('Initial admin user email'),
  ADMIN_PASSWORD: Joi.string().required().description('Initial admin user password'),
  ADMIN_NAME: Joi.string().required().description('Initial admin user name'),
  NEXT_PUBLIC_API_URL: Joi.string().uri().description('Public API URL for the frontend'),
});
