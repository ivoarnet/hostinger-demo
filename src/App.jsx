import { useEffect, useState } from 'react'

const pocketbaseUrl = (import.meta.env.VITE_POCKETBASE_URL || '').replace(/\/+$/, '')
const recordsUrl = `${pocketbaseUrl}/api/collections/messages/records`

async function requestMessages(options) {
  const response = await fetch(recordsUrl, options)
  if (!response.ok) {
    throw new Error(`PocketBase request failed (${response.status}).`)
  }
  return response.json()
}

function Messages() {
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!pocketbaseUrl) return
    const controller = new AbortController()
    requestMessages({ signal: controller.signal })
      .then((data) => setMessages(data.items))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  async function addMessage(event) {
    event.preventDefault()
    const message = text.trim()
    if (!message || saving) return
    setSaving(true)
    setError('')
    try {
      const record = await requestMessages({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message }),
      })
      setMessages((current) => [...current, record])
      setText('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (!pocketbaseUrl) {
    return <p>Set VITE_POCKETBASE_URL to connect to PocketBase. See the README for setup.</p>
  }

  return (
    <>
      <p>Messages are loaded from and saved to the PocketBase API.</p>
      <form onSubmit={addMessage}>
        <label htmlFor="message">Message</label>
        <input id="message" value={text} onChange={(event) => setText(event.target.value)} maxLength={200} required />
        <button disabled={saving || loading} type="submit">{saving ? 'Saving…' : 'Add message'}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {loading ? <p>Loading messages…</p> : messages.length ? (
        <ul>{messages.map((message) => <li key={message.id}>{message.text}</li>)}</ul>
      ) : <p>No messages yet.</p>}
    </>
  )
}

function ApiDemo() {
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function callApi() {
    setLoading(true)
    setResult('')
    setError('')
    try {
      const response = await fetch('/api/hello')
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || `API request failed (${response.status}).`)
      setResult(JSON.stringify(data, null, 2))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach the sample API.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h2>Try the sample Node API</h2>
      <p>Call <code>GET /api/hello</code> and see its JSON response.</p>
      <button disabled={loading} onClick={callApi} type="button">
        {loading ? 'Calling API…' : 'Call sample API'}
      </button>
      {error && <p role="alert">{error}</p>}
      {result && <pre role="status">{result}</pre>}
    </section>
  )
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  return (
    <main>
      <nav aria-label="Main navigation">
        <a href="/">Home</a>
        <a href="/page1">Page 1</a>
        <a href="/page2">Page 2</a>
      </nav>
      {path === '/' ? (
        <><h1>Hostinger React demo</h1><p>Explore two static routes and API examples.</p><ApiDemo /></>
      ) : path === '/page1' ? (
        <><h1>Page 1</h1><p>This is a static React page.</p></>
      ) : path === '/page2' ? (
        <><h1>Page 2</h1><Messages /></>
      ) : (
        <><h1>Page not found</h1><p>Choose a page from the navigation.</p></>
      )}
    </main>
  )
}

export default App
