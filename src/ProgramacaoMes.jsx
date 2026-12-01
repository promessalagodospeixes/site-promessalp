import { useRef, useState } from 'react'

// Mural "Programação do mês": monta sozinho um cartaz com o mês atual, os
// horários fixos (culto/EB/oração/células) e os eventos da agenda daquele mês.
// Botão "Baixar pra postar" vira uma imagem (PNG) para WhatsApp/Instagram.

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
const MESES_A = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']

export default function ProgramacaoMes({ horarios = [], celulas = [], eventos = [], endereco = '', cidade = '' }) {
  const posterRef = useRef(null)
  const [baixando, setBaixando] = useState(false)

  const agora = new Date()
  const mes = agora.getMonth()
  const ano = agora.getFullYear()

  // Eventos da agenda que caem NESTE mês (os que já vêm carregados são de hoje em diante).
  const doMes = (eventos || []).filter((ev) => {
    if (!ev.data) return false
    const d = new Date(ev.data + 'T00:00:00')
    return d.getMonth() === mes && d.getFullYear() === ano
  })

  // Células: dia + hora, resumido
  const celulasResumo = (celulas || []).map((c) => c.horario).filter(Boolean)

  const baixar = async () => {
    if (!posterRef.current) return
    setBaixando(true)
    try {
      const { toPng } = await import('https://esm.sh/html-to-image@1.11.13')
      // skipFonts: não tenta copiar o CSS do Google Fonts (trava de segurança do
      // navegador) — a imagem sai limpa, sem erros no console.
      const dataUrl = await toPng(posterRef.current, { pixelRatio: 2.4, cacheBust: true, skipFonts: true, backgroundColor: '#F4F3F1' })
      const a = document.createElement('a')
      a.download = `programacao-${MESES_A[mes].toLowerCase()}-${ano}.png`
      a.href = dataUrl
      a.click()
    } catch (e) {
      alert('Não consegui gerar a imagem agora. Tente de novo em instantes.')
    } finally {
      setBaixando(false)
    }
  }

  return (
    <section id="programacao" className="pm-sec">
      <style>{`
        .pm-sec{background:var(--papel-alt);padding:clamp(48px,7vw,86px) 0}
        .pm-in{max-width:980px;margin:0 auto;padding:0 20px;display:grid;grid-template-columns:1fr;gap:26px;align-items:center}
        @media(min-width:860px){.pm-in{grid-template-columns:0.9fr 1.1fr;gap:40px}}
        .pm-intro .pm-chapeu{font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:800;color:var(--azul)}
        .pm-intro h2{font-family:var(--sora);font-weight:700;font-size:clamp(28px,4vw,44px);line-height:1.05;letter-spacing:-.03em;color:var(--grafite);margin:12px 0 14px;text-wrap:balance}
        .pm-intro p{font-size:16px;color:var(--corpo2);max-width:40ch;margin-bottom:22px}
        .pm-baixar{display:inline-flex;align-items:center;gap:9px;background:var(--azul);color:#fff;font-weight:700;font-size:15px;padding:14px 24px;border-radius:99px;border:0;cursor:pointer;box-shadow:0 18px 40px -18px rgba(30,110,150,.85);transition:transform .2s,filter .2s}
        .pm-baixar:hover{transform:translateY(-2px);filter:brightness(1.05)}
        .pm-baixar:disabled{opacity:.6;cursor:default;transform:none}
        .pm-dica{display:block;margin-top:12px;font-size:13px;color:var(--fraco)}
        /* ---- o cartaz ---- */
        .pm-wrap{display:flex;justify-content:center}
        .pm-poster{width:100%;max-width:420px;background:#fff;border-radius:22px;overflow:hidden;box-shadow:var(--sombra-grande);border:1px solid var(--linha)}
        .pm-top{background:var(--azul);color:#fff;padding:22px 24px 20px;position:relative}
        .pm-top .pm-logo{display:flex;align-items:center;gap:10px}
        .pm-top .pm-logo img{height:34px;width:auto;filter:brightness(0) invert(1);opacity:.96}
        .pm-top .pm-logo span{font-family:var(--sora);font-weight:700;font-size:13.5px;letter-spacing:-.01em}
        .pm-top .pm-cab{font-size:11px;letter-spacing:.2em;text-transform:uppercase;font-weight:700;color:var(--azul-claro);margin-top:16px}
        .pm-top .pm-mes{font-family:var(--sora);font-weight:700;font-size:34px;line-height:1;letter-spacing:-.03em;margin-top:4px}
        .pm-top .pm-ano{font-family:var(--serif);font-style:italic;font-size:20px;color:var(--azul-claro);margin-left:6px}
        .pm-corpo{padding:18px 22px 8px}
        .pm-bloco-tit{font-size:11px;letter-spacing:.16em;text-transform:uppercase;font-weight:800;color:var(--azul);margin:14px 0 8px}
        .pm-lin{display:flex;align-items:baseline;gap:10px;padding:7px 0;border-bottom:1px dashed var(--linha-suave)}
        .pm-lin:last-child{border-bottom:0}
        .pm-quando{flex:0 0 94px;font-family:var(--sora);font-weight:700;font-size:13px;color:var(--grafite)}
        .pm-oq{font-size:14px;color:var(--corpo)}
        .pm-cel{font-size:13.5px;color:var(--corpo);padding:6px 0;border-bottom:1px dashed var(--linha-suave)}
        .pm-cel:last-child{border-bottom:0}
        .pm-ev{display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px dashed var(--linha-suave)}
        .pm-ev:last-child{border-bottom:0}
        .pm-ev-data{flex:0 0 auto;width:46px;text-align:center;background:var(--azul-bg);border-radius:10px;padding:5px 0}
        .pm-ev-dia{font-family:var(--sora);font-weight:700;font-size:17px;color:var(--azul-esc);line-height:1}
        .pm-ev-mes{font-size:9px;font-weight:700;letter-spacing:.1em;color:var(--azul);margin-top:1px}
        .pm-ev-oq .pm-ev-t{font-family:var(--sora);font-weight:600;font-size:14px;color:var(--grafite);line-height:1.2}
        .pm-ev-oq .pm-ev-m{font-size:12px;color:var(--fraco);margin-top:1px}
        .pm-vazio{font-size:13.5px;color:var(--fraco);padding:8px 0}
        .pm-rodape{background:var(--papel);padding:14px 22px;border-top:1px solid var(--linha);text-align:center}
        .pm-rodape .e{font-size:12px;color:var(--corpo2)}
        .pm-rodape .s{font-size:11px;color:var(--fraco);margin-top:2px}
      `}</style>

      <div className="pm-in">
        <div className="pm-intro">
          <div className="pm-chapeu">Programação do mês</div>
          <h2>Tudo o que vai acontecer, num lugar só.</h2>
          <p>O sistema monta esta arte sozinho todo mês, com os horários e a agenda. Baixe e compartilhe no WhatsApp ou Instagram.</p>
          <button type="button" className="pm-baixar" onClick={baixar} disabled={baixando}>
            {baixando ? 'Gerando imagem…' : '⬇ Baixar pra postar'}
          </button>
          <span className="pm-dica">A imagem sai pronta no tamanho de story/post.</span>
        </div>

        <div className="pm-wrap">
          <div className="pm-poster" ref={posterRef}>
            <div className="pm-top">
              <div className="pm-logo">
                <img src="/logo.png" alt="" crossOrigin="anonymous" />
                <span>Promessa Lago dos Peixes</span>
              </div>
              <div className="pm-cab">Programação de</div>
              <div className="pm-mes">{MESES[mes]}<span className="pm-ano">{ano}</span></div>
            </div>

            <div className="pm-corpo">
              <div className="pm-bloco-tit">Toda semana</div>
              {horarios.map((h, i) => (
                <div className="pm-lin" key={i}>
                  <div className="pm-quando">{h.dia} · {h.hora}</div>
                  <div className="pm-oq">{h.desc}</div>
                </div>
              ))}
              {celulasResumo.length > 0 && (
                <div className="pm-lin">
                  <div className="pm-quando">Na semana</div>
                  <div className="pm-oq">Células nos lares — {celulasResumo.join(' · ')}</div>
                </div>
              )}

              <div className="pm-bloco-tit">Neste mês</div>
              {doMes.length > 0 ? (
                doMes.map((ev, i) => {
                  const d = new Date(ev.data + 'T00:00:00')
                  return (
                    <div className="pm-ev" key={i}>
                      <div className="pm-ev-data">
                        <div className="pm-ev-dia">{String(d.getDate()).padStart(2, '0')}</div>
                        <div className="pm-ev-mes">{MESES_A[d.getMonth()]}</div>
                      </div>
                      <div className="pm-ev-oq">
                        <div className="pm-ev-t">{ev.titulo}</div>
                        <div className="pm-ev-m">{ev.hora ? `${ev.hora}` : ''}{ev.hora && ev.ministerio ? ' · ' : ''}{ev.ministerio || ''}</div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className="pm-vazio">A agenda deste mês é só os encontros de toda semana. Acompanhe nosso Instagram para novidades.</div>
              )}
            </div>

            <div className="pm-rodape">
              <div className="e">📍 {endereco}</div>
              <div className="s">{cidade} · promessalagodospeixes.com.br</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
