/* ROUTE usuarios */
const db = require("../infra/database");
const express = require("express");
const router = express.Router();
const { autenticarToken } = require("../middleware/autenticartoken");
const bcrypt = require("bcryptjs");
const usuarioSrv = require("../service/usuarioService");
const tokenSrv = require("../service/tokenService");

const erroDB = require("../util/userfunctiondb");
const regra = require("../util/regraUsuario");

router.use(autenticarToken);

/* quem esta chamando (sempre do token). Erros de regra: 403 (nunca 401: o front desloga em 401). */
async function executorDe(req, res) {
  const executor = await usuarioSrv.getUsuario(req.id_empresa, req.id_usuario);
  if (!executor) {
    res.status(403).json({ erro: "Regra de negócio", tabela: "Usuario", message: "Usuário Não Encontrado." });
    return null;
  }
  return executor;
}
const negar = (res, message) => res.status(403).json({ erro: "Regra de negócio", tabela: "Usuario", message });
/* ROTA GETONE usuario */
router.get("/:id_empresa/:id", async function (req, res) {
  try {
    const executor = await executorDe(req, res);
    if (!executor) return;
    if (Number(req.params.id) !== Number(executor.id) && regra.ehOperador(executor)) {
      return negar(res, "Opção Não Disponível Para OPERADORES.");
    }
    const lsLista = await usuarioSrv.getUsuario(req.id_empresa, req.params.id);
    if (lsLista == null) {
      res.status(409).json({ message: "Usuario Não Encontrada." });
    } else {
      res.status(200).json(regra.semSenha(lsLista));
    }
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "usuario", message: err.message });
    }
  }
});
/* ROTA GETALL usuario */
router.get("/", async function (req, res) {
  try {
    const executor = await executorDe(req, res);
    if (!executor) return;
    if (regra.ehOperador(executor)) return negar(res, "Opção Não Disponível Para OPERADORES.");
    const lsLista = (await usuarioSrv.getUsuarios()).map(regra.semSenha);
    if (lsLista.length == 0) {
      res
        .status(409)
        .json({ message: "Nehuma Informação Para Esta Consulta." });
    } else {
      res.status(200).json(lsLista);
    }
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "usuario", message: err.message });
    }
  }
});
/* ROTA INSERT usuario */
router.post("/", async function (req, res) {
  try {
    const executor = await executorDe(req, res);
    if (!executor) return;
    const usuario = { ...req.body, id_empresa: req.id_empresa };
    if (!regra.podeAtribuirGrupo(executor, usuario.grupo)) {
      return negar(res, "Você Não Tem Permissão Para Cadastrar Usuário Deste Grupo.");
    }
    const registro = await usuarioSrv.insertUsuario(usuario);
    if (registro == null) {
      res.status(409).json({ message: "Usuario Cadastrado!" });
    } else {
      res.status(200).json(regra.semSenha(registro));
    }
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "Usuario", message: err.message });
    }
  }
});
/* ROTA UPDATE usuario */
router.put("/", async function (req, res) {
  try {
    const executor = await executorDe(req, res);
    if (!executor) return;
    const atual = await usuarioSrv.getUsuario(req.id_empresa, Number(req.body.id));
    if (!atual) return negar(res, "Usuário Não Encontrado.");
    const usuario = { ...req.body, id_empresa: req.id_empresa };
    if (Number(atual.id) === Number(executor.id)) {
      // o proprio usuario: so dados de contato. Grupo, situacao e troca de senha ficam como estao.
      usuario.grupo = atual.grupo;
      usuario.ativo = atual.ativo;
      usuario.trocarsenha = atual.trocarsenha;
    } else {
      if (!regra.podeGerenciar(executor, atual) || !regra.podeAtribuirGrupo(executor, usuario.grupo)) {
        return negar(res, "Você Não Tem Permissão Para Alterar Este Usuário.");
      }
      usuario.ativo = atual.ativo; // a situacao so muda pela rota propria (e com a mesma regra)
      usuario.trocarsenha = atual.trocarsenha;
    }
    const registro = await usuarioSrv.updateUsuario(usuario);
    if (registro == null) {
      res.status(409).json({ message: "Usuario Alterado Com Sucesso!" });
    } else {
      res.status(200).json(regra.semSenha(registro));
    }
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "Usuario", message: err.message });
    }
  }
});

router.put("/updateusuarioativo", async function (req, res) {
  try {
    const executor = await executorDe(req, res);
    if (!executor) return;
    const atual = await usuarioSrv.getUsuario(req.id_empresa, Number(req.body.id));
    if (!atual) return negar(res, "Usuário Não Encontrado.");
    if (Number(atual.id) === Number(executor.id)) return negar(res, "Você Não Pode Alterar A Própria Situação.");
    if (!regra.podeGerenciar(executor, atual)) return negar(res, "Você Não Tem Permissão Para Alterar Este Usuário.");
    // so a situacao muda; o resto vem do cadastro (nada do corpo alem de S/N)
    const usuario = { ...atual, ativo: req.body.ativo === "S" ? "S" : "N" };
    const registro = await usuarioSrv.updateUsuarioAtivo(usuario);
    if (registro == null) {
      res.status(409).json({ message: "Usuario Alterado Com Sucesso!" });
    } else {
      res.status(200).json(regra.semSenha(registro));
    }
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "Usuario", message: err.message });
    }
  }
});

/* ROTA DELETE usuario */
router.delete("/:id_empresa/:id", async function (req, res) {
  try {
    const executor = await executorDe(req, res);
    if (!executor) return;
    const atual = await usuarioSrv.getUsuario(req.id_empresa, Number(req.params.id));
    if (!atual) return negar(res, "Usuário Não Encontrado.");
    if (Number(atual.id) === Number(executor.id)) return negar(res, "Você Não Pode Excluir O Próprio Usuário.");
    if (!regra.podeGerenciar(executor, atual)) return negar(res, "Você Não Tem Permissão Para Excluir Este Usuário.");
    await usuarioSrv.deleteUsuario(req.id_empresa, req.params.id);
    res.status(200).json({ message: "Usuario Excluído Com Sucesso!" });
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "Usuario", message: err.message });
    }
  }
});
/* ROTA CONSULTA POST usuarios */
router.post("/usuarios", async function (req, res) {
  /*
                          	{
                          		"id_empresa":0, 
                          		"id":0, 
                          		"razao":"", 
                          		"cnpj_cpf":"", 
                          		"grupo":0, 
                          		"pagina":0, 
                          		"tamPagina":50, 
                          		"contador":"N", 
                          		"orderby":"", 
                          		"sharp":false 
                          	}
                          */
  try {
    const executor = await executorDe(req, res);
    if (!executor) return;
    if (regra.ehOperador(executor)) return negar(res, "Opção Não Disponível Para OPERADORES.");
    const params = { ...req.body, id_empresa: req.id_empresa };
    const lsRegistros = (await usuarioSrv.getUsuarios(params)).map(regra.semSenha);
    if (lsRegistros.length == 0) {
      res.status(409).json({ message: "Usuario Nenhum Registro Encontrado!" });
    } else {
      res.status(200).json(lsRegistros);
    }
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "Usuario", message: err.message });
    }
  }
});

/* ROTA atualiza senha usuario */
router.post("/updatesenha", async function (req, res) {
  try {
    /*
                                          {
                                            
                                            "senhaantiga" : "123456",
                                            "senhanova": "marcos@2026",	
                                            "senharepetida": "marcos@2026",
                                            "reciclar" : "N"
                                          }
                                         */

    const { senhaantiga, senhanova, senharepetida, reciclar } = req.body;
    const id_empresa = req.id_empresa;
    const id_usuario = req.id_usuario;

    console.log("REQUISIÇÃO UPDATE SENHA USUARIO:", req.body);
    if (senhanova !== senharepetida) {
      throw new erroDB.UserException("Regra de negócio", [
        {
          tabela: "TROCA DE SENHA",
          message: "Senha Nova E Senha Repetida Não Conferem!",
        },
      ]);
      return;
    }

    user = await usuarioSrv.getUsuario(id_empresa, id_usuario);

    if (!user) {
      throw new erroDB.UserException("Regra de negócio", [
        {
          tabela: "Usuário Não Encontrado",
          message: "Falha ao Atualizar Senha!",
        },
      ]);
      return;
    }

    if (!user || !bcrypt.compareSync(senhaantiga, user.senha)) {
      throw new erroDB.UserException("Regra de negócio", [
        {
          tabela: "Senha Antiga Não Confere!",
          message: "Falha ao Atualizar Senha!",
        },
      ]);
      return;
    }

    const hashedPassword = await bcrypt.hash(senhanova, 10);

    const registro = await usuarioSrv.updatesenhaUsuario(
      id_empresa,
      id_usuario,
      hashedPassword,
      reciclar,
    );

    if (registro == null) {
      res.status(409).json({ message: "Falha ao Atualizar Senha!" });
    } else {
      res.status(200).json(registro);
    }
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "Usuario", message: err.message });
    }
  }
});

/* ROTA atualiza senha usuario */
router.post("/logout", async function (req, res) {
  try {
    const id_empresa = req.id_empresa;
    const id_usuario = req.id_usuario;

    user = await usuarioSrv.getUsuario(id_empresa, id_usuario);

    if (!user) {
      throw new erroDB.UserException("Regra de negócio", [
        { tabela: "LOGOUT", message: "Falha No LogOut !" },
      ]);
      return;
    }

    await tokenSrv.deleteTokenByUser(id_empresa, id_usuario);

    res.status(200).json({ message: "Log Out Executado Com Sucesso!" });
  } catch (err) {
    if (err.name == "MyExceptionDB") {
      res.status(409).json(err);
    } else {
      res
        .status(500)
        .json({ erro: "BAK-END", tabela: "Usuario", message: err.message });
    }
  }
});

module.exports = router;
