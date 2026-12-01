import { useRef, useState } from 'react'

// Programação do mês:
//  • NA TELA: faixa horizontal que cabe na tela (grade de quadradinhos, sem rolar).
//  • BAIXAR: gera uma ARTE VERTICAL DE STORIES (9:16) pronta pra postar.

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
const MESES_A = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
const DIAS_A = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']

export default function ProgramacaoMes({ horarios = [], celulas = [], eventos = [], endereco = '', cidade = '' }) {
  const storiesRef = useRef(null)
  const [baixando, setBaixando] = useState(false)

  const agora = new Date()
  const mes = agora.getMonth()
  const ano = agora.getFullYear()

  const doMes = (eventos || []).filter((ev) => {
    if (!ev.data) return false
    const d = new Date(ev.data + 'T00:00:00')
    return d.getMonth() === mes && d.getFullYear() === ano
  })
  const celulasResumo = (celulas || []).map((c) => c.horario).filter(Boolean)

  const baixar = async () => {
    if (!storiesRef.current) return
    setBaixando(true)
    try {
      const { toPng } = await import('https://esm.sh/html-to-image@1.11.13')
      const node = storiesRef.current
      // garante que a logo terminou de carregar (senão sai branco)
      const imgs = Array.from(node.querySelectorAll('img'))
      await Promise.all(imgs.map(img => (img.complete && img.naturalWidth) ? null : new Promise(res => { img.onload = res; img.onerror = res })))
      const opts = { pixelRatio: 2, cacheBust: true, skipFonts: true, backgroundColor: '#ffffff', width: 540, height: 960 }
      // a arte PRECISA estar dentro da tela na hora da captura (fora dela sai branca).
      // trazemos pra frente por um instante, capturamos e escondemos de novo.
      const prev = node.getAttribute('style') || ''
      node.style.cssText += ';opacity:1;left:0;top:0;z-index:2147483647;pointer-events:none;'
      await new Promise(r => setTimeout(r, 80))
      // encolhe o conteúdo pra caber tudo, se o mês tiver muitos eventos
      const body = node.querySelector('.ps-body')
      const bin = node.querySelector('.ps-body-in')
      let prevBin = ''
      if (body && bin) {
        prevBin = bin.getAttribute('style') || ''
        bin.style.transform = 'none'; bin.style.width = '100%'
        const disp = body.clientHeight, need = bin.scrollHeight
        if (need > disp) {
          const k = Math.max(0.5, (disp - 6) / need)   // -6px de folga pro último item não encostar
          bin.style.transform = `scale(${k})`
          bin.style.width = (100 / k) + '%'
        }
      }
      let dataUrl = ''
      try {
        await toPng(node, opts)                       // 1ª "aquece"
        await new Promise(r => setTimeout(r, 150))
        dataUrl = await toPng(node, opts)             // 2ª é a boa
      } finally {
        if (bin) bin.setAttribute('style', prevBin)
        node.setAttribute('style', prev)
      }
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
    <section className="pm-sec">
      <style>{`
        .pm-sec{width:100%;height:100%;display:flex;box-sizing:border-box;padding:clamp(12px,2.2vh,26px) clamp(12px,3vw,40px)}
        .pm-cartaz{flex:1;min-height:0;display:flex;flex-direction:column;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 30px 70px -34px rgba(20,40,55,.5);border:1px solid var(--linha)}
        .pm-ctopo{flex:0 0 auto;background:var(--azul);color:#fff;display:flex;align-items:center;gap:12px;padding:clamp(10px,1.5vw,16px) clamp(14px,2.2vw,26px)}
        .pm-ctopo img{height:clamp(24px,2.4vw,34px);width:auto}
        .pm-ctit{font-size:clamp(9px,1vw,12px);letter-spacing:.16em;text-transform:uppercase;font-weight:700;color:var(--azul-claro);line-height:1}
        .pm-cmes{font-family:var(--sora);font-weight:700;font-size:clamp(17px,2.2vw,28px);line-height:1;letter-spacing:-.02em;margin-top:3px}
        .pm-cano{font-family:var(--serif);font-style:italic;color:var(--azul-claro);margin-left:5px}
        .pm-baixar{margin-left:auto;display:inline-flex;align-items:center;gap:7px;background:#fff;color:var(--azul);font-weight:700;font-size:13px;padding:9px 15px;border-radius:99px;border:0;cursor:pointer;white-space:nowrap;transition:filter .2s}
        .pm-baixar:hover{filter:brightness(.95)}
        .pm-baixar:disabled{opacity:.65;cursor:default}
        .pm-semana{flex:0 0 auto;display:flex;flex-wrap:wrap;gap:7px;padding:clamp(10px,1.4vw,14px) clamp(14px,2.2vw,26px) 2px}
        .pm-pill{background:var(--azul-bg);border-radius:9px;padding:6px 10px;font-size:clamp(10px,1vw,12.5px);color:var(--grafite)}
        .pm-pill b{font-family:var(--sora);color:var(--azul-esc)}
        .pm-grade{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));grid-auto-rows:1fr;gap:10px;padding:clamp(10px,1.4vw,16px) clamp(14px,2.2vw,26px)}
        .pm-q{position:relative;perspective:1000px;min-height:0}
        .pm-qin{position:absolute;inset:0;transition:transform .6s cubic-bezier(.4,0,.2,1);transform-style:preserve-3d}
        .pm-q:hover .pm-qin{transform:rotateY(180deg)}
        .pm-face{position:absolute;inset:0;border-radius:12px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:1px solid var(--linha);display:flex}
        .pm-front{background:var(--azul)}
        .pm-front img{width:100%;height:100%;object-fit:cover;display:block}
        .pm-front-txt{display:flex;flex-direction:column;justify-content:space-between;padding:11px;color:#fff;width:100%}
        .pm-front-txt .d{font-family:var(--sora);font-weight:700;font-size:23px;line-height:1}
        .pm-front-txt .d small{display:block;font-size:10px;letter-spacing:.1em;color:var(--azul-claro);margin-top:2px}
        .pm-front-txt .t{font-size:12.5px;font-weight:600;line-height:1.25}
        .pm-selo-arte{position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,transparent,rgba(16,32,45,.86));color:#fff}
        .pm-selo-arte .d{font-family:var(--sora);font-weight:700;font-size:12.5px}
        .pm-selo-arte .t{font-size:11px;opacity:.95;line-height:1.2}
        .pm-back{transform:rotateY(180deg);background:var(--azul-esc);color:#fff;flex-direction:column;justify-content:center;gap:5px;padding:12px;text-align:center}
        .pm-back .bd{font-family:var(--sora);font-weight:700;font-size:15px}
        .pm-back .bt{font-size:12.5px;font-weight:600;line-height:1.3}
        .pm-back .bm{font-size:11px;color:var(--azul-claro)}
        .pm-vazio{grid-column:1/-1;align-self:center;text-align:center;font-size:13px;color:var(--fraco);padding:20px}
        .pm-cfoot{flex:0 0 auto;background:var(--papel);border-top:1px solid var(--linha);text-align:center;padding:clamp(7px,1vw,11px);font-size:clamp(10px,.95vw,12px);color:var(--corpo2)}
        /* celular: deixa rolar e usa 2 colunas de altura confortável */
        @media(max-width:600px){
          .pm-grade{grid-template-columns:repeat(2,1fr);grid-auto-rows:minmax(118px,1fr);gap:9px}
          .pm-front-txt .d{font-size:20px}
        }

        /* ---- ARTE DE STORIES (escondida, só pra baixar) 9:16 ---- */
        .pm-stories{position:fixed;left:0;top:0;width:540px;height:960px;display:flex;flex-direction:column;background:#fff;font-family:var(--sora),Arial,sans-serif;opacity:0;pointer-events:none;z-index:-1}
        .ps-top{background:var(--azul);color:#fff;padding:34px 36px 26px}
        .ps-top img{height:46px;width:auto;display:block;margin-bottom:18px}
        .ps-cab{font-size:15px;letter-spacing:.24em;text-transform:uppercase;font-weight:700;color:var(--azul-claro)}
        .ps-mes{font-weight:700;font-size:58px;line-height:1;letter-spacing:-.03em;margin-top:4px}
        .ps-ano{font-family:var(--serif);font-style:italic;font-size:34px;color:var(--azul-claro);margin-left:8px}
        .ps-body{flex:1;min-height:0;padding:26px 36px 10px;overflow:hidden}
        .ps-body-in{transform-origin:top left;width:100%}
        .ps-sec{font-size:13px;letter-spacing:.16em;text-transform:uppercase;font-weight:800;color:var(--azul);margin:0 0 10px}
        .ps-sec.m2{margin-top:22px}
        .ps-lin{display:flex;align-items:baseline;gap:12px;padding:8px 0;border-bottom:1px dashed var(--linha-suave)}
        .ps-q{flex:0 0 118px;font-weight:700;font-size:17px;color:var(--grafite)}
        .ps-oq{font-size:16px;color:var(--corpo)}
        .ps-ev{display:flex;align-items:center;gap:14px;padding:9px 0;border-bottom:1px dashed var(--linha-suave)}
        .ps-ev-data{flex:0 0 auto;width:56px;text-align:center;background:var(--azul-bg);border-radius:12px;padding:7px 0}
        .ps-ev-dia{font-weight:700;font-size:22px;color:var(--azul-esc);line-height:1}
        .ps-ev-mes{font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--azul);margin-top:2px}
        .ps-ev-t{font-weight:600;font-size:17px;color:var(--grafite);line-height:1.2}
        .ps-ev-m{font-size:13px;color:var(--fraco);margin-top:1px}
        .ps-foot{flex:0 0 auto;background:var(--papel);text-align:center;padding:18px 24px;font-size:14px;color:var(--corpo2);line-height:1.5}
      `}</style>

      {/* ---- NA TELA: faixa horizontal que cabe na tela ---- */}
      <div className="pm-cartaz">
        <div className="pm-ctopo">
          <img src="/logo-branca.png" alt="Promessa Lago dos Peixes" />
          <div>
            <div className="pm-ctit">Programação de</div>
            <div className="pm-cmes">{MESES[mes]}<span className="pm-cano">{ano}</span></div>
          </div>
          <button type="button" className="pm-baixar" onClick={baixar} disabled={baixando}>
            {baixando ? 'Gerando…' : '⬇ Baixar pra postar (story)'}
          </button>
        </div>

        <div className="pm-semana">
          {horarios.map((h, i) => (
            <div className="pm-pill" key={i}><b>{h.dia} · {h.hora}</b> — {h.desc}</div>
          ))}
          {celulasResumo.length > 0 && (
            <div className="pm-pill"><b>Células</b> — {celulasResumo.join(' · ')}</div>
          )}
        </div>

        <div className="pm-grade">
          {doMes.length === 0 && (
            <div className="pm-vazio">A agenda deste mês é só os encontros de toda semana. Acompanhe nosso Instagram para novidades.</div>
          )}
          {doMes.map((ev, i) => {
            const d = new Date(ev.data + 'T00:00:00')
            const dia = String(d.getDate()).padStart(2, '0')
            const detalhe = `${DIAS_A[d.getDay()]} ${dia}/${MESES_A[d.getMonth()]}${ev.hora ? ` · ${ev.hora}` : ''}`
            return (
              <div className="pm-q" key={i}>
                <div className="pm-qin">
                  <div className="pm-face pm-front">
                    {ev.capa ? (
                      <>
                        <img src={ev.capa} alt={ev.titulo} loading="lazy" crossOrigin="anonymous" />
                        <div className="pm-selo-arte">
                          <div className="d">{dia}/{MESES_A[d.getMonth()]}</div>
                          <div className="t">{ev.titulo}</div>
                        </div>
                      </>
                    ) : (
                      <div className="pm-front-txt">
                        <div className="d">{dia}<small>{MESES_A[d.getMonth()]}</small></div>
                        <div className="t">{ev.titulo}</div>
                      </div>
                    )}
                  </div>
                  <div className="pm-face pm-back">
                    <div className="bd">{dia}/{MESES_A[d.getMonth()]}</div>
                    <div className="bt">{ev.titulo}</div>
                    <div className="bm">{detalhe}{ev.ministerio ? ` · ${ev.ministerio}` : ''}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ---- ESCONDIDO: arte vertical de stories (é o que o botão baixa) ---- */}
      <div className="pm-stories" ref={storiesRef} aria-hidden="true">
        <div className="ps-top">
          <img src="/logo-branca.png" alt="" crossOrigin="anonymous" />
          <div className="ps-cab">Programação de</div>
          <div className="ps-mes">{MESES[mes]}<span className="ps-ano">{ano}</span></div>
        </div>
        <div className="ps-body">
         <div className="ps-body-in">
          <div className="ps-sec">Toda semana</div>
          {horarios.map((h, i) => (
            <div className="ps-lin" key={i}>
              <div className="ps-q">{h.dia} · {h.hora}</div>
              <div className="ps-oq">{h.desc}</div>
            </div>
          ))}
          {celulasResumo.length > 0 && (
            <div className="ps-lin"><div className="ps-q">Células</div><div className="ps-oq">{celulasResumo.join(' · ')}</div></div>
          )}
          {doMes.length > 0 && <div className="ps-sec m2">Neste mês</div>}
          {doMes.map((ev, i) => {
            const d = new Date(ev.data + 'T00:00:00')
            return (
              <div className="ps-ev" key={i}>
                <div className="ps-ev-data">
                  <div className="ps-ev-dia">{String(d.getDate()).padStart(2, '0')}</div>
                  <div className="ps-ev-mes">{MESES_A[d.getMonth()]}</div>
                </div>
                <div>
                  <div className="ps-ev-t">{ev.titulo}</div>
                  <div className="ps-ev-m">{ev.hora ? ev.hora : ''}{ev.hora && ev.ministerio ? ' · ' : ''}{ev.ministerio || ''}</div>
                </div>
              </div>
            )
          })}
         </div>
        </div>
        <div className="ps-foot">📍 {endereco} · {cidade}<br />promessalagodospeixes.com.br</div>
      </div>
    </section>
  )
}
