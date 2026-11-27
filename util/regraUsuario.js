/*
  Regras de quem pode fazer o que com USUARIOS (aplicadas no SERVIDOR; a tela so esconde).
    Grupos: 1 MASTER | 3 ADM | 4 OPERADOR | 99 TI

    TI      cria/edita/exclui qualquer usuario e atribui qualquer grupo (1, 3, 4, 99).
    MASTER  cria/edita/exclui usuarios dos grupos 1, 3 e 4 (nunca TI) e atribui 1, 3 ou 4.
    ADM     cria/edita/exclui somente OPERADOR e atribui somente 4.
    OPERADOR nao gerencia usuarios.

    Em qualquer perfil: ninguem se exclui nem se inativa, e o usuario NUNCA altera o proprio grupo/situacao
    (so os dados de contato). Isso fecha a promocao de privilegio (ex.: OPERADOR virar MASTER via API).
*/
const MASTER = 1;
const ADM = 3;
const OPERADOR = 4;
const TI = 99;

const ATRIBUIVEIS = { [TI]: [MASTER, ADM, OPERADOR, TI], [MASTER]: [MASTER, ADM, OPERADOR], [ADM]: [OPERADOR] };

function podeAtribuirGrupo(executor, grupo) {
  return (ATRIBUIVEIS[Number(executor.grupo)] || []).includes(Number(grupo));
}

/* o executor pode gerenciar (criar/editar/excluir/inativar) este usuario ja existente? (outra pessoa, nao ele mesmo) */
function podeGerenciar(executor, alvo) {
  return podeAtribuirGrupo(executor, alvo.grupo);
}

function ehOperador(executor) {
  return Number(executor.grupo) === OPERADOR;
}

/* retira o hash da senha antes de devolver o usuario ao cliente */
function semSenha(usuario) {
  if (!usuario) return usuario;
  const { senha, ...resto } = usuario;
  return resto;
}

module.exports = { MASTER, ADM, OPERADOR, TI, podeAtribuirGrupo, podeGerenciar, ehOperador, semSenha };
