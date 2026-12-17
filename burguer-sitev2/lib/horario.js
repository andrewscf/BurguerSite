import { HORARIOS, DIAS_SEMANA } from './config'

const FUSO = 'America/Sao_Paulo'
const DIA_CURTO = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

function paraMinutos(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

// Lê dia da semana e hora no fuso de São Paulo, independente do aparelho do cliente.
function agoraNoFuso(data) {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: FUSO,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(data)
  const pegar = (tipo) => partes.find((p) => p.type === tipo).value
  return {
    dia: DIA_CURTO[pegar('weekday')],
    minutos: Number(pegar('hour')) * 60 + Number(pegar('minute')),
  }
}

// Retorna { aberto, texto } para exibir na home.
// Considera que o horário de fechamento é no mesmo dia da abertura.
export function statusLoja(data = new Date(), horarios = HORARIOS) {
  const { dia, minutos } = agoraNoFuso(data)
  const hoje = horarios[dia]

  if (hoje && minutos >= paraMinutos(hoje.abre) && minutos < paraMinutos(hoje.fecha)) {
    return { aberto: true, texto: `Aberto agora, até ${hoje.fecha}`, curto: `Aberto até ${hoje.fecha}` }
  }

  if (hoje && minutos < paraMinutos(hoje.abre)) {
    return { aberto: false, texto: `Fechado agora. Abrimos hoje às ${hoje.abre}`, curto: `Fechado · abre ${hoje.abre}` }
  }

  for (let i = 1; i <= 7; i++) {
    const proximoDia = (dia + i) % 7
    const horario = horarios[proximoDia]
    if (horario) {
      const quando = i === 1 ? 'amanhã' : DIAS_SEMANA[proximoDia].toLowerCase()
      return { aberto: false, texto: `Fechado agora. Abrimos ${quando} às ${horario.abre}`, curto: `Fechado · abre ${quando} ${horario.abre}` }
    }
  }

  return { aberto: false, texto: 'Fechado no momento', curto: 'Fechado' }
}
