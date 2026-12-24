import express from 'express';
import request from 'supertest';
import { parseBody } from './parse-body.js';

const kilobytes = (n: number) => 'x'.repeat(n * 1024);

describe('parseBody', () => {
  const app = express();
  app.use(parseBody);
  app.use((req, res) => {
    res.json({ received: req.body });
  });
  const send = (path: string, data: string) =>
    request(app).post(path).send({ data });

  it('reads JSON and form bodies', async () => {
    const json = await send('/api/users', 'ana').expect(200);
    expect(json.body.received).toEqual({ data: 'ana' });
    const form = await send('/api/users', 'ana').type('form').expect(200);
    expect(form.body.received).toEqual({ data: 'ana' });
  });

  it('refuses more than 1 MB outside the import routes', async () => {
    await send('/api/users', kilobytes(1100)).expect(413);
    await send('/api/users/imports/x', kilobytes(1100)).expect(413);
  });

  it.each(['/api/imports/csv', '/imports/json?x=1'])(
    'takes a big file on %s',
    async (path) => {
      await send(path, kilobytes(1100)).expect(200);
    },
  );
});
