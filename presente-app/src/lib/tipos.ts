export type Ocasiao = 'namoro' | 'mae' | 'pai' | 'amizade' | 'aniversario' | 'natal'

export interface Foto { key: string; legenda: string; url?: string }
export interface Musica { videoId: string; titulo: string; artista: string; capa?: string; preview?: string }

export interface Presente {
  ocasiao: Ocasiao
  para: string
  de: string
  desde: string
  fotos: Foto[]
  musica: Musica | null
  mensagem: string
  motivos?: string[]
  vales?: string[]
  roleta?: string[]
  quiz?: { pergunta: string; opcoes: string[]; certa: number } | null
  ceu?: boolean
  numeros?: boolean
}

export interface Tema {
  nome: string
  fundo: string
  fundo2: string
  tinta: string
  acento: string
  abertura: string
  contador: string
  desdeRotulo: string
  fim: string
}

export const TEMAS: Record<Ocasiao, Tema> = {
  namoro: { nome: 'Namoro', fundo: '#100a0b', fundo2: '#4a0d13', tinta: '#f6ece8', acento: '#ff2f3d', abertura: 'Uma retrospectiva da nossa história', contador: 'Juntos há', desdeRotulo: 'Desde quando vocês estão juntos?', fim: 'Eu te amo, {nome}.' },
  mae: { nome: 'Mãe', fundo: '#3b1a10', fundo2: '#8a3b22', tinta: '#fdf1e6', acento: '#ffc58a', abertura: 'Uma retrospectiva pra melhor mãe do mundo', contador: 'Cuidando de mim há', desdeRotulo: 'Quando você nasceu? (desde lá ela cuida de você)', fim: 'Te amo, mãe.' },
  pai: { nome: 'Pai', fundo: '#14221c', fundo2: '#2c4a3a', tinta: '#eef3ea', acento: '#b8e07a', abertura: 'Uma retrospectiva pro meu herói', contador: 'Sendo meu pai há', desdeRotulo: 'Quando você nasceu? (desde lá ele é seu pai)', fim: 'Te amo, pai.' },
  amizade: { nome: 'Amizade', fundo: '#1d1830', fundo2: '#3b2f6b', tinta: '#f4f1ff', acento: '#ffd65a', abertura: 'Uma retrospectiva da nossa amizade', contador: 'Amigos há', desdeRotulo: 'Desde quando vocês são amigos?', fim: 'Obrigado por existir, {nome}.' },
  aniversario: { nome: 'Aniversário', fundo: '#0f1d33', fundo2: '#1f3f73', tinta: '#eef4ff', acento: '#7fd0ff', abertura: 'Uma retrospectiva do seu ano', contador: 'Fazendo o mundo melhor há', desdeRotulo: 'Data de nascimento', fim: 'Feliz aniversário, {nome}.' },
  natal: { nome: 'Natal', fundo: '#0e2117', fundo2: '#14402a', tinta: '#fbf4e8', acento: '#ff5a4e', abertura: 'Uma retrospectiva de Natal pra você', contador: 'Juntos há', desdeRotulo: 'Desde quando vocês se conhecem?', fim: 'Feliz Natal, {nome}.' },
}

export const PRECO = 9.9
