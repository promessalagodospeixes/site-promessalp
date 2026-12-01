import { useEffect, useState } from 'react'
import { enviarPedidoOracao, carregarMural, orarPedido } from './config/site.js'

// Mural de Oração: a pessoa envia um pedido (anônimo se quiser). Nada aparece
// sozinho — só o que o pastor/secretário liberar no sistema de gestão. No site
// mostra o pedido + primeiro nome (se houver) + botão "🙏 Estou orando".

function primeiroNome(nome) {
  if (!nome) return ''
  return String(nome).trim().split(/\s+/)[0]
}

function quando(iso) {
  try {
    const d = new Date(iso)
    const dias = Math.floor((Date.now() - d.getTime()) / 86400000)
    if (dias <= 0) return 'hoje'
    if (dias === 1) return 'ontem'
    if (dias < 7) return `há ${dias} dias`
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
  } catch (e) {
    return ''
  }
}

const JA_OREI = 'promessa-orei-v1'

export default function MuralOracao({ participeUrl }) {
  const [pedido, setPedido] = useState('')
  const [nome, setNome] = useState('')
  const [contato, setContato] = useState('')
  const [envio, setEnvio] = useState('') // '' | enviando | ok | erro
  const [lista, setLista] = useState([])
  const [jaOrei, setJaOrei] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem(JA_OREI) || '[]')) } catch (e) { return new Set() }
  })

  useEffect(() => { carregarMural().then(setLista) }, [])

  const salvarOrei = (set) => {
    try { localStorage.setItem(JA_OREI, JSON.stringify([...set])) } catch (e) { /* sem espaço */ }
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (pedido.trim().length < 3) return
    setEnvio('enviando')
    const ok = await enviarPedidoOracao(nome, contato, pedido)
    // Avisa a igreja por e-mail também (mesmo caminho do formulário atual).
    if (ok && participeUrl) {
      try {
        await fetch(participeUrl, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tipo: 'oracao', assunto: 'Site — pedido de oração (Mural)', campos: { Nome: nome || 'Anônimo', Contato: contato || '—', Pedido: pedido } }),
        })
      } catch (err) { /* o importante (guardar) já foi feito */ }
    }
    if (ok) { setEnvio('ok'); setPedido(''); setNome(''); setContato('') }
    else setEnvio('erro')
  }

  const orar = async (id) => {
    if (jaOrei.has(id)) return
    const novoSet = new Set(jaOrei); novoSet.add(id); setJaOrei(novoSet); salvarOrei(novoSet)
    setLista((l) => l.map((p) => (p.id === id ? { ...p, oracoes: (p.oracoes || 0) + 1 } : p)))
    const total = await orarPedido(id)
    if (typeof total === 'number') setLista((l) => l.map((p) => (p.id === id ? { ...p, oracoes: total } : p)))
  }

  return (
    <section id="oracao" className="mo-sec">
      <style>{`
        .mo-sec{background:var(--papel);padding:clamp(44px,6vw,80px) 0}
        .mo-in{max-width:1040px;margin:0 auto;padding:0 20px;display:grid;grid-template-columns:1fr;gap:28px}
        @media(min-width:880px){.mo-in{grid-template-columns:1fr 1fr;gap:40px;align-items:start}}
        .mo-chapeu{font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:800;color:var(--azul)}
        .mo-tit{font-family:var(--sora);font-weight:700;font-size:clamp(26px,3.4vw,40px);line-height:1.05;letter-spacing:-.03em;color:var(--grafite);margin:12px 0 10px}
        .mo-sub{font-size:15.5px;color:var(--corpo2);max-width:42ch;margin-bottom:20px}
        .mo-form{background:#fff;border:1px solid var(--linha);border-radius:18px;padding:20px;box-shadow:var(--sombra-leve)}
        .mo-form label{display:block;font-size:13px;font-weight:600;color:var(--grafite);margin:0 0 5px}
        .mo-form input,.mo-form textarea{width:100%;background:var(--campo);border:1px solid var(--linha);border-radius:11px;padding:12px 13px;font-size:15px;font-family:var(--jakarta);color:var(--tinta);margin-bottom:13px}
        .mo-form textarea{resize:vertical;min-height:96px}
        .mo-form input:focus,.mo-form textarea:focus{outline:none;border-color:var(--azul)}
        .mo-dupla{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        @media(max-width:460px){.mo-dupla{grid-template-columns:1fr}}
        .mo-btn{width:100%;background:var(--azul);color:#fff;font-weight:700;font-size:15.5px;padding:14px;border:0;border-radius:99px;cursor:pointer;box-shadow:0 18px 40px -18px rgba(30,110,150,.85);transition:filter .2s}
        .mo-btn:hover{filter:brightness(1.05)}
        .mo-btn:disabled{opacity:.6;cursor:default}
        .mo-nota{display:block;margin-top:10px;font-size:12px;color:var(--fraco);line-height:1.5}
        .mo-ok{background:var(--azul-bg);border:1px solid var(--azul-claro);border-radius:14px;padding:18px;text-align:center}
        .mo-ok b{font-family:var(--sora);color:var(--azul-esc)}
        .mo-ok p{font-size:14px;color:var(--corpo);margin-top:6px}
        .mo-ok button{margin-top:12px;background:transparent;border:1.5px solid var(--borda-ghost);color:var(--grafite);font-weight:700;font-size:14px;padding:10px 18px;border-radius:99px;cursor:pointer}
        .mo-mural-tit{font-family:var(--sora);font-weight:700;font-size:17px;color:var(--grafite);margin-bottom:4px}
        .mo-mural-sub{font-size:13px;color:var(--fraco);margin-bottom:14px}
        .mo-lista{display:flex;flex-direction:column;gap:12px;max-height:560px;overflow-y:auto;padding-right:4px}
        .mo-card{background:#fff;border:1px solid var(--linha);border-radius:14px;padding:14px 16px}
        .mo-card .txt{font-size:14.5px;color:var(--corpo);line-height:1.55}
        .mo-card .pe{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
        .mo-quem{font-size:12.5px;color:var(--fraco)}
        .mo-quem b{color:var(--grafite);font-weight:700}
        .mo-orar{display:inline-flex;align-items:center;gap:7px;background:var(--azul-bg);border:1px solid var(--azul-claro);color:var(--azul-esc);font-weight:700;font-size:13px;padding:7px 13px;border-radius:99px;cursor:pointer;transition:background .2s}
        .mo-orar:hover{background:var(--azul-claro)}
        .mo-orar:disabled{cursor:default;opacity:.85}
        .mo-vazio{background:#fff;border:1px dashed var(--linha);border-radius:14px;padding:22px;text-align:center;font-size:14px;color:var(--fraco)}
      `}</style>

      <div className="mo-in">
        <div>
          <div className="mo-chapeu">Mural de Oração</div>
          <h2 className="mo-tit">Podemos orar por você?</h2>
          <p className="mo-sub">Escreva seu pedido com liberdade — pode ser anônimo. Nossa equipe de intercessão leva cada pedido às reuniões de oração.</p>

          {envio === 'ok' ? (
            <div className="mo-ok">
              <b>🙏 Recebemos seu pedido.</b>
              <p>Ele chegou à igreja e será levado em oração. Que Deus te console e te sustente.</p>
              <button type="button" onClick={() => setEnvio('')}>Enviar outro pedido</button>
            </div>
          ) : (
            <form className="mo-form" onSubmit={enviar}>
              <div className="mo-dupla">
                <div>
                  <label>Seu nome (opcional)</label>
                  <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Pode ser anônimo" autoComplete="name" />
                </div>
                <div>
                  <label>Contato (opcional)</label>
                  <input value={contato} onChange={(e) => setContato(e.target.value)} placeholder="WhatsApp ou e-mail" />
                </div>
              </div>
              <label>Seu pedido de oração</label>
              <textarea value={pedido} onChange={(e) => setPedido(e.target.value)} required placeholder="Escreva aqui…" />
              <button className="mo-btn" type="submit" disabled={envio === 'enviando' || pedido.trim().length < 3}>
                {envio === 'enviando' ? 'Enviando…' : 'Enviar pedido de oração'}
              </button>
              <span className="mo-nota">Seu contato fica só com a igreja. Seu pedido só aparece no mural ao lado se a liderança liberar — e, se aparecer, nunca mostramos seu contato.</span>
              {envio === 'erro' && <span className="mo-nota" style={{ color: 'var(--azul-esc)' }}>Não consegui enviar agora. Tente de novo em instantes.</span>}
            </form>
          )}
        </div>

        <div>
          <div className="mo-mural-tit">Mural da igreja</div>
          <div className="mo-mural-sub">Pedidos que a igreja está levando em oração. Toque em 🙏 para orar junto.</div>
          {lista.length === 0 ? (
            <div className="mo-vazio">Ainda não há pedidos no mural. Seja o primeiro a compartilhar — ou ore pelos que chegarem.</div>
          ) : (
            <div className="mo-lista">
              {lista.map((p) => (
                <div className="mo-card" key={p.id}>
                  <div className="txt">{p.pedido}</div>
                  <div className="pe">
                    <span className="mo-quem">{p.nome ? <><b>{primeiroNome(p.nome)}</b> · </> : null}{quando(p.criado_em)}</span>
                    <button className="mo-orar" type="button" onClick={() => orar(p.id)} disabled={jaOrei.has(p.id)}>
                      🙏 {jaOrei.has(p.id) ? 'Orando' : 'Estou orando'}{p.oracoes ? ` · ${p.oracoes}` : ''}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
