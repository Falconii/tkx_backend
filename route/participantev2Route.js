/* ROUTE participantesv2 */
const db = require('../infra/database');
const express = require('express');
const router = express.Router(); 
const { autenticarToken} = require('../middleware/autenticartoken');
const participantev2Srv = require('../service/participantev2Service');
router.use(autenticarToken); 
const { exigirGrupoNaEscrita, ehGravacao } = require("../middleware/autorizacao");
router.use(exigirGrupoNaEscrita(1, 3, 99)); // perfil conferido no servidor (403)
// situacao do evento (a mesma regra da tela): alterar/excluir participante so com o evento 0 (Aguardando Liberacao) ou 1 (Aguardando Importacao);
// incluir so em evento nao Encerrado. Erro de regra = 409 (nunca 401).
router.use(async function (req, res, next) {
  try {
    if (!ehGravacao(req)) return next();
    const partes = req.path.split("/").filter(Boolean); // DELETE /:id_empresa/:id_evento/:id
    const id_evento = Number(req.method === "DELETE" ? partes[1] : req.body && req.body.id_evento);
    const evento = id_evento ? await require("../service/eventoService").getEvento(req.id_empresa, id_evento) : null;
    if (!evento) return res.status(409).json({ erro: "Regra de negócio", tabela: "Participantev2", message: "Evento Não Existe!" });
    const status = String(evento.status);
    if (req.method === "POST" && status === "4") {
      return res.status(409).json({ erro: "Regra de negócio", tabela: "Participantev2", message: "Evento Encerrado Não Aceita Novos Participantes." });
    }
    if (req.method !== "POST" && status !== "0" && status !== "1") {
      return res.status(409).json({ erro: "Regra de negócio", tabela: "Participantev2", message: "Participante Só Pode Ser Alterado Ou Excluído Com O Evento Aguardando Liberação Ou Importação." });
    }
    next();
  } catch (err) {
    res.status(500).json({ erro: "BAK-END", tabela: "Participantev2", message: err.message });
  }
});
/* ROTA GETONE participantev2 */
router.get("/:id_empresa/:id_evento/:id",async function(req, res) {try 
	{
		const lsLista = await participantev2Srv.getParticipantev2(req.params.id_empresa,req.params.id_evento,req.params.id);
		if (lsLista == null) 
		{
			res.status(409).json({ message: 'Participantev2 Não Encontrada.' });
		}
	else
		{
			res.status(200).json(lsLista);
		}
	}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'participantev2', message: err.message });
		}
	}
})
/* ROTA GETALL participantev2 */
router.get("/",async function(req, res) {try 
	{
		const lsLista = await participantev2Srv.getParticipantesv2();
		if (lsLista.length == 0) 
		{
			res.status(409).json({ message: 'Nehuma Informação Para Esta Consulta.'} );
		}
	else
		{
			res.status(200).json(lsLista);
		}
	}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'participantev2', message: err.message });
		}
	}
})
/* ROTA INSERT participantev2 */
router.post("/",async function(req, res) {try 
	{
		const participantev2 = req.body;
		const registro = await participantev2Srv.insertParticipantev2(participantev2);		if (registro == null)
		{			res.status(409).json({ message: 'Participantev2 Cadastrado!' });
		}
		else
		{
			res.status(200).json(registro);
		}
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Participantev2', message: err.message });
		}
	}
})
/* ROTA UPDATE participantev2 */
router.put("/",async function(req, res) {try 
	{
		const participantev2 = req.body;
		const registro = await participantev2Srv.updateParticipantev2(participantev2);		if (registro == null)
		{			res.status(409).json({ message: 'Participantev2 Alterado Com Sucesso!' });
		}
		else
		{
			res.status(200).json(registro);
		}
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Participantev2', message: err.message });
		}
	}
})
/* ROTA DELETE participantev2 */
router.delete("/:id_empresa/:id_evento/:id",async function(req, res) {try 
	{
		await participantev2Srv.deleteParticipantev2(req.params.id_empresa,req.params.id_evento,req.params.id);		res.status(200).json({ message: 'Participantev2 Excluído Com Sucesso!' });
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Participantev2', message: err.message });
		}
	}
})
/* ROTA CONSULTA POST participantesv2 */
router.post("/participantesv2",async function(req, res) {/*
	{
		"id_empresa":0, 
		"id_evento":0, 
		"id":0, 
		"inscricao":0, 
		"nro_peito":0, 
		"id_categoria":0, 
		"nome":"", 
		"cnpj_cpf":"", 
		"evento_descricao":"", 
		"categoria_descricao":"", 
		"pagina":0, 
		"tamPagina":50, 
		"contador":"N", 
		"orderby":"", 
		"sharp":false 
	}
*/
try 
	{
		const params = req.body;
		const lsRegistros = await participantev2Srv.getParticipantesv2(params);		if (lsRegistros.length == 0)
		{			res.status(409).json({ message: 'Participantev2 Nenhum Registro Encontrado!' });
		}
		else
		{
			res.status(200).json(lsRegistros);
		}
}
catch (err)
	{
		if(err.name == 'MyExceptionDB')
		{
			res.status(409).json(err);
		}
		else
		{
			res.status(500).json({ erro: 'BAK-END', tabela: 'Participantev2', message: err.message });
		}
	}
})

module.exports = router;
