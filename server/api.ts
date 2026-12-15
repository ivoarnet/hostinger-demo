import { createServer } from 'node:http'

const server = createServer((request, response) => {
  response.setHeader('Content-Type', 'application/json; charset=utf-8')

  if (request.url?.split('?')[0] !== '/api/hello') {
    response.writeHead(404)
    response.end(JSON.stringify({ error: 'Not found' }))
  } else if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET' })
    response.end(JSON.stringify({ error: 'Method not allowed' }))
  } else {
    response.end(JSON.stringify({ message: 'Hello from the sample API!' }))
  }
})

server.listen(Number(process.env.PORT || 3000))
