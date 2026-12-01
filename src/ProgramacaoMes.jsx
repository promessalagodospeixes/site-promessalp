import { useRef, useState } from 'react'

// "Programação do mês" — cartaz HORIZONTAL (16:9) montado sozinho com os horários
// fixos e os eventos da agenda daquele mês. Botão "Baixar pra postar" vira PNG.

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro']
const MESES_A = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']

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
  }).slice(0, 7)

  const celulasResumo = (celulas || []).map((c) => c.horario).filter(Boolean)

  const baixar = async () => {
    if (!posterRef.current) return
    setBaixando(true)
    try {
      const { toPng } = await import('https://esm.sh/html-to-image@1.11.13')
      const dataUrl = await toPng(posterRef.current, { pixelRatio: 2.4, cacheBust: true, skipFonts: true, backgroundColor: '#ffffff' })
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
        .pm-sec{width:100%;padding:clamp(24px,4vh,48px) 0}
        .pm-in{max-width:1040px;margin:0 auto;padding:0 clamp(16px,4vw,40px)}
        .pm-head{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:16px}
        .pm-head .pm-chapeu{font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:800;color:var(--azul)}
        .pm-head h2{font-family:var(--sora);font-weight:700;font-size:clamp(22px,3vw,34px);line-height:1;letter-spacing:-.02em;color:var(--grafite);margin:6px 0 0}
        .pm-baixar{display:inline-flex;align-items:center;gap:8px;background:var(--azul);color:#fff;font-weight:700;font-size:14px;padding:12px 20px;border-radius:99px;border:0;cursor:pointer;box-shadow:0 14px 34px -16px rgba(30,110,150,.85);transition:transform .2s,filter .2s}
        .pm-baixar:hover{transform:translateY(-2px);filter:brightness(1.05)}
        .pm-baixar:disabled{opacity:.6;cursor:default;transform:none}

        /* ---- cartaz 16:9 horizontal ---- */
        .pm-cartaz{width:100%;aspect-ratio:16/9;background:#fff;border-radius:18px;overflow:hidden;
          box-shadow:0 30px 70px -30px rgba(20,40,55,.5);border:1px solid var(--linha);display:flex;flex-direction:column}
        .pm-ctopo{background:var(--azul);color:#fff;display:flex;align-items:center;gap:14px;padding:clamp(12px,2.2vw,22px) clamp(16px,2.6vw,30px)}
        .pm-ctopo img{height:clamp(26px,3vw,40px);width:auto}
        .pm-ctopo .pm-ctit{font-size:clamp(10px,1.1vw,13px);letter-spacing:.18em;text-transform:uppercase;font-weight:700;color:var(--azul-claro);line-height:1}
        .pm-ctopo .pm-cmes{font-family:var(--sora);font-weight:700;font-size:clamp(20px,2.8vw,36px);line-height:1;letter-spacing:-.02em;margin-top:3px}
        .pm-ctopo .pm-cano{font-family:var(--serif);font-style:italic;color:var(--azul-claro);margin-left:6px}
        .pm-cbody{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:clamp(14px,2.2vw,30px);padding:clamp(14px,2.2vw,26px) clamp(16px,2.6vw,30px);min-height:0}
        .pm-col{min-height:0;overflow:hidden}
        .pm-bloco-tit{font-size:clamp(10px,1vw,12px);letter-spacing:.14em;text-transform:uppercase;font-weight:800;color:var(--azul);margin:0 0 8px}
        .pm-lin{display:flex;align-items:baseline;gap:10px;padding:clamp(4px,.7vw,7px) 0;border-bottom:1px dashed var(--linha-suave)}
        .pm-lin:last-child{border-bottom:0}
        .pm-quando{flex:0 0 auto;min-width:92px;font-family:var(--sora);font-weight:700;font-size:clamp(11px,1.15vw,14px);color:var(--grafite)}
        .pm-oq{font-size:clamp(11px,1.1vw,13.5px);color:var(--corpo)}
        .pm-ev{display:flex;align-items:center;gap:11px;padding:clamp(4px,.7vw,7px) 0;border-bottom:1px dashed var(--linha-suave)}
        .pm-ev:last-child{border-bottom:0}
        .pm-ev-data{flex:0 0 auto;width:clamp(38px,3.4vw,46px);text-align:center;background:var(--azul-bg);border-radius:9px;padding:4px 0}
        .pm-ev-dia{font-family:var(--sora);font-weight:700;font-size:clamp(14px,1.5vw,17px);color:var(--azul-esc);line-height:1}
        .pm-ev-mes{font-size:9px;font-weight:700;letter-spacing:.1em;color:var(--azul);margin-top:1px}
        .pm-ev-t{font-family:var(--sora);font-weight:600;font-size:clamp(11px,1.15vw,14px);color:var(--grafite);line-height:1.2}
        .pm-ev-m{font-size:clamp(10px,1vw,12px);color:var(--fraco);margin-top:1px}
        .pm-vazio{font-size:clamp(11px,1.1vw,13px);color:var(--fraco)}
        .pm-cfoot{background:var(--papel);border-top:1px solid var(--linha);text-align:center;padding:clamp(8px,1.4vw,14px);font-size:clamp(10px,1vw,12px);color:var(--corpo2)}
        @media(max-width:620px){
          .pm-cartaz{aspect-ratio:auto}
          .pm-cbody{grid-template-columns:1fr}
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

          <div className="pm-cbody">
            <div className="pm-col">
              <div className="pm-bloco-tit">Toda semana</div>
              {horarios.map((h, i) => (
                <div className="pm-lin" key={i}>
                  <div className="pm-quando">{h.dia} · {h.hora}</div>
                  <div className="pm-oq">{h.desc}</div>
                </div>
              ))}
              {celulasResumo.length > 0 && (
                <div className="pm-lin">
                  <div className="pm-quando">Células</div>
                  <div className="pm-oq">{celulasResumo.join(' · ')}</div>
                </div>
              )}
            </div>

            <div className="pm-col">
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
                      <div>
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
          </div>

          <div className="pm-cfoot">📍 {endereco} · {cidade} · promessalagodospeixes.com.br</div>
        </div>
      </div>
    </section>
  )
}
