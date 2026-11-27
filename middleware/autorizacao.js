/*
  AUTORIZACAO por perfil (grupo) no SERVIDOR. A tela so esconde botoes; quem decide e esta camada.
  Use depois de autenticarToken (que preenche req.id_empresa e req.id_usuario a partir do token).

    exigirGrupo(1, 99)        -> bloqueia a rota inteira para quem nao e MASTER/TI
    exigirGrupoNaEscrita(...) -> bloqueia apenas gravacoes: PUT, DELETE e POST em "/" (inclusao).
                                 POST em sub-rotas ("/eventos", "/usuarios"...) sao CONSULTAS e passam.

  Grupos: 1 MASTER | 3 ADM | 4 OPERADOR | 99 TI.
  Bloqueio responde 403 (nunca 401: o front desloga o usuario em 401).
*/
const usuarioSrv = require("../service/usuarioService");

async function carregaUsuario(req) {
  if (!req.usuarioLogado) req.usuarioLogado = await usuarioSrv.getUsuario(req.id_empresa, req.id_usuario);
  return req.usuarioLogado;
}

function negar(res) {
  return res.status(403).json({ erro: "Regra de negócio", message: "Você Não Tem Permissão Para Esta Operação." });
}

function exigirGrupo(...grupos) {
  return async function (req, res, next) {
    try {
      const u = await carregaUsuario(req);
      if (!u || !grupos.includes(Number(u.grupo))) return negar(res);
      next();
    } catch (err) {
      res.status(500).json({ erro: "BAK-END", message: err.message });
    }
  };
}

const ehGravacao = (req) => req.method === "PUT" || req.method === "DELETE" || req.method === "PATCH" || (req.method === "POST" && req.path === "/");

function exigirGrupoNaEscrita(...grupos) {
  const guarda = exigirGrupo(...grupos);
  return function (req, res, next) {
    if (!ehGravacao(req)) return next();
    return guarda(req, res, next);
  };
}

const MASTER = 1, ADM = 3, OPERADOR = 4, TI = 99;
module.exports = { exigirGrupo, exigirGrupoNaEscrita, ehGravacao, MASTER, ADM, OPERADOR, TI };
