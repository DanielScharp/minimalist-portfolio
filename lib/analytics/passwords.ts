import { randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'

const KEY_LENGTH = 32
// Sem caracteres que se confundem ao ler ou ditar (0/o, 1/l/i).
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, KEY_LENGTH, (error, key) => (error ? reject(error) : resolve(key)))
  })
}

/** Senha aleatória em blocos, fácil de copiar: "k7mq-x2vd-9hpt-w4ne" (~79 bits). */
export function generatePassword() {
  const block = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')
  return [block(), block(), block(), block()].join('-')
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  return `${salt.toString('hex')}:${(await derive(password, salt)).toString('hex')}`
}

/** Sem hash (e-mail desconhecido) faz a mesma conta, para o tempo de resposta não revelar quais e-mails existem. */
export async function verifyPassword(password: string, stored: string | null) {
  const [salt, key] = (stored ?? '').split(':')
  const derived = await derive(password, Buffer.from(salt || '00', 'hex'))
  const expected = Buffer.from(key ?? '', 'hex')
  return expected.length === KEY_LENGTH && timingSafeEqual(derived, expected)
}
