import { json, urlencoded } from 'express';
import type { NextFunction, Request, Response } from 'express';

const parsers = (limit: string) => ({
  json: json({ limit }),
  form: urlencoded({ limit, extended: true }),
});

const everyday = parsers('1mb');
// Apple Health exports are large.
const imports = parsers('25mb');
const IMPORT_ROUTES = /^(\/api)?\/imports\//;

/** Reads the request body; runs after the auth middleware, so only signed-in users send big files. */
export function parseBody(req: Request, res: Response, next: NextFunction) {
  const { json, form } = IMPORT_ROUTES.test(req.originalUrl)
    ? imports
    : everyday;
  json(req, res, (error?: unknown) =>
    error ? next(error) : form(req, res, next),
  );
}
