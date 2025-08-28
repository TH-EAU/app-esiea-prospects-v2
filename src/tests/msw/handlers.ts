/*

import { http, HttpResponse } from 'msw'
export const handlers = [
  http.post('/api/leads', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({ id: 'remote-1', ...body }, { status: 201 })
  }),
]
*/