import express from 'express';
import { getCatalog } from '../services/catalogSync.js';

export const catalogRouter = express.Router();

catalogRouter.get('/', async (_req, res, next) => {
  try {
    return res.json(await getCatalog());
  } catch (error) {
    return next(error);
  }
});
