/* ROUTE parametros */
const db = require('../../infra/database');
const express = require('express');
const router = express.Router();
const parametroSrv = require('../../service/parametroService');
const { autenticarToken} = require('../../middleware/autenticartoken');

router.use(autenticarToken);
// parametros (filtros salvos) sao de cada usuario: gravar/excluir so os proprios (403)
router.use(function (req, res, next) {
  const grava = req.method === "PUT" || req.method === "DELETE" || (req.method === "POST" && (req.path === "/" || req.path === "/atualizarparametro"));
  if (!grava) return next();
  const alvo = req.method === "DELETE" ? Number(req.path.split("/").filter(Boolean)[3]) : Number(req.body && req.body.id_usuario);
  if (alvo !== Number(req.id_usuario)) return res.status(403).json({ erro: "Regra de negócio", message: "Parâmetro De Outro Usuário." });
  next();
});

/* ATUALIZA parametro */
router.post("/atualizarparametro", async function(req, res) {
    try {

        console.log(req.body);

        const parametro = req.body;

        const param = await parametroSrv.getParametro(parametro.id_empresa, parametro.modulo, parametro.assinatura, parametro.id_usuario);

        console.log('atualizarparametro seek', param);

        if (param == null) {
            console.log('Inseri', parametro);
            const registro = await parametroSrv.insertParametro(parametro);
            if (registro == null) {
                res.status(409).json({ message: 'Parametro Não Cadastrado!' });
            } else {
                res.status(200).json(registro);
            }
        } else {
            console.log('Alterei', parametro);
            const registro = await parametroSrv.updateParametro(parametro);
            if (registro == null) {
                res.status(409).json({ message: 'Parametro Alterado Com Sucesso!' });
            } else {
                res.status(200).json(registro);
            }
        }
    } catch (err) {
        if (err.name == 'MyExceptionDB') {
            res.status(409).json(err);
        } else {
            res.status(500).json({ erro: 'BAK-END', tabela: 'Parametro', message: err.message });
        }
    }
})

module.exports = router;