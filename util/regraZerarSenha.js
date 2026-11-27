/*
  Regra: quem pode zerar a senha de quem.
    MASTER (1) e TI (99): qualquer usuario.
    ADM (3): somente OPERADOR (4) e a propria senha.
    OPERADOR (4): ninguem (nem a propria por esta rota; ele usa "trocar senha").
  Impede que um ADM zere a senha de um Master/TI (a senha padrao passaria a ser conhecida e ele entraria como Master).
*/
const GRUPO_MASTER = 1;
const GRUPO_ADM = 3;
const GRUPO_OPERADOR = 4;
const GRUPO_TI = 99;

function podeZerarSenha(executor, alvo) {
  const g = Number(executor.grupo);
  if (g === GRUPO_MASTER || g === GRUPO_TI) return true;
  if (g === GRUPO_ADM) return Number(alvo.grupo) === GRUPO_OPERADOR || Number(alvo.id) === Number(executor.id);
  return false;
}

module.exports = { podeZerarSenha, GRUPO_MASTER, GRUPO_ADM, GRUPO_OPERADOR, GRUPO_TI };
