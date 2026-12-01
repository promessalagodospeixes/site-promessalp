import { useRef, useState } from 'react'

// "Programação do mês" — cabeçalho + horários da semana + GRADE de quadradinhos,
// um por evento da agenda. Se o evento tiver ARTE (capa) subida no sistema, o
// quadradinho mostra a arte; senão, mostra data + nome. No hover, o quadradinho
// vira e mostra os detalhes. Botão "Baixar pra postar" vira PNG.

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
const MESES_A = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
const DIAS_A = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB']

export default function ProgramacaoMes({ horarios = [], celulas = [], eventos = [], endereco = '', cidade = '' }) {
  const posterRef = useRef(null)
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
    if (!posterRef.current) return
    setBaixando(true)
    try {
      const { toPng } = await import('https://esm.sh/html-to-image@1.11.13')
      const dataUrl = await toPng(posterRef.current, { pixelRatio: 2.2, cacheBust: true, skipFonts: true, backgroundColor: '#ffffff' })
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
        .pm-sec{width:100%;padding:clamp(20px,3.5vh,40px) 0}
        .pm-in{max-width:none;margin:0;padding:0 clamp(14px,3vw,44px)}
        .pm-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:16px}
        .pm-head .pm-chapeu{font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:800;color:var(--azul)}
        .pm-head h2{font-family:var(--sora);font-weight:700;font-size:clamp(22px,3vw,34px);line-height:1;letter-spacing:-.02em;color:var(--grafite);margin:6px 0 0}
        .pm-baixar{display:inline-flex;align-items:center;gap:8px;background:var(--azul);color:#fff;font-weight:700;font-size:14px;padding:12px 20px;border-radius:99px;border:0;cursor:pointer;box-shadow:0 14px 34px -16px rgba(30,110,150,.85);transition:transform .2s,filter .2s}
        .pm-baixar:hover{transform:translateY(-2px);filter:brightness(1.05)}
        .pm-baixar:disabled{opacity:.6;cursor:default;transform:none}

        /* cartaz (área que baixa) */
        .pm-cartaz{background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 30px 70px -34px rgba(20,40,55,.5);border:1px solid var(--linha)}
        .pm-ctopo{background:var(--azul);color:#fff;display:flex;align-items:center;gap:14px;padding:clamp(12px,1.8vw,18px) clamp(16px,2.4vw,28px)}
        .pm-ctopo img{height:clamp(26px,2.6vw,36px);width:auto}
        .pm-ctopo .pm-ctit{font-size:clamp(9px,1vw,12px);letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:var(--azul-claro);line-height:1}
        .pm-ctopo .pm-cmes{font-family:var(--sora);font-weight:700;font-size:clamp(18px,2.4vw,30px);line-height:1;letter-spacing:-.02em;margin-top:3px}
        .pm-ctopo .pm-cano{font-family:var(--serif);font-style:italic;color:var(--azul-claro);margin-left:6px}

        /* faixa de horários da semana */
        .pm-semana{display:flex;flex-wrap:wrap;gap:8px;padding:clamp(12px,1.8vw,18px) clamp(16px,2.4vw,28px) 4px}
        .pm-pill{background:var(--azul-bg);border-radius:10px;padding:7px 12px;font-size:clamp(11px,1.1vw,13px);color:var(--grafite)}
        .pm-pill b{font-family:var(--sora);color:var(--azul-esc)}

        /* grade de quadradinhos (eventos) */
        .pm-grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,172px),1fr));gap:12px;
          padding:clamp(10px,1.6vw,18px) clamp(16px,2.4vw,28px) clamp(16px,2.4vw,24px)}
        .pm-q{perspective:1000px;aspect-ratio:1/1}
        .pm-qin{position:relative;width:100%;height:100%;transition:transform .6s cubic-bezier(.4,0,.2,1);transform-style:preserve-3d;border-radius:14px}
        .pm-q:hover .pm-qin{transform:rotateY(180deg)}
        .pm-face{position:absolute;inset:0;border-radius:14px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:1px solid var(--linha);display:flex}
        .pm-front{background:var(--azul)}
        .pm-front img{width:100%;height:100%;object-fit:cover;display:block}
        .pm-front-txt{display:flex;flex-direction:column;justify-content:space-between;padding:12px;color:#fff;width:100%}
        .pm-front-txt .d{font-family:var(--sora);font-weight:700;font-size:26px;line-height:1}
        .pm-front-txt .d small{display:block;font-size:11px;letter-spacing:.1em;color:var(--azul-claro);margin-top:2px}
        .pm-front-txt .t{font-size:13px;font-weight:600;line-height:1.25}
        .pm-selo-arte{position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,transparent,rgba(16,32,45,.86));color:#fff}
        .pm-selo-arte .d{font-family:var(--sora);font-weight:700;font-size:13px}
        .pm-selo-arte .t{font-size:11.5px;opacity:.95;line-height:1.2}
        .pm-back{transform:rotateY(180deg);background:var(--azul-esc);color:#fff;flex-direction:column;justify-content:center;gap:6px;padding:14px;text-align:center}
        .pm-back .bd{font-family:var(--sora);font-weight:700;font-size:16px}
        .pm-back .bt{font-size:13px;font-weight:600;line-height:1.3}
        .pm-back .bm{font-size:11.5px;color:var(--azul-claro)}
        .pm-vazio{grid-column:1/-1;font-size:13px;color:var(--fraco);padding:8px 0}

        .pm-cfoot{background:var(--papel);border-top:1px solid var(--linha);text-align:center;padding:clamp(8px,1.2vw,13px);font-size:clamp(10px,1vw,12px);color:var(--corpo2)}
        /* Celular: 2 colunas de quadradinhos, mais baixinhos */
        @media(max-width:560px){
          .pm-grade{grid-template-columns:repeat(2,1fr);gap:10px;padding:12px 14px 16px}
          .pm-q{aspect-ratio:4/5}
          .pm-semana{padding:12px 14px 2px}
          .pm-front-txt .d{font-size:22px}
        }
      `}</style>

      <div className="pm-in">
        <div className="pm-head">
          <div>
            <div className="pm-chapeu">Programação do mês</div>
            <h2>{MESES[mes]} de {ano}</h2>
          </div>
          <button type="button" className="pm-baixar" onClick={baixar} disabled={baixando}>
            {baixando ? 'Gerando imagem…' : '⬇ Baixar pra postar'}
          </button>
        </div>

        <div className="pm-cartaz" ref={posterRef}>
          <div className="pm-ctopo">
            <img src="/logo-branca.png" alt="Promessa Lago dos Peixes" crossOrigin="anonymous" />
            <div>
              <div className="pm-ctit">Programação de</div>
              <div className="pm-cmes">{MESES[mes]}<span className="pm-cano">{ano}</span></div>
            </div>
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

          <div className="pm-cfoot">📍 {endereco} · {cidade} · promessalagodospeixes.com.br</div>
        </div>
      </div>
    </section>
  )
}
