/*
  JOB DIARIO de limpeza da tabela "tarefas"  (todo dia as 07:00, horario de Sao Paulo)

  Exclui as tarefas solicitadas ha mais de DIAS_RETENCAO dias e, se existir, o arquivo (xlsx) de cada uma.
    - o arquivo e removido ANTES do registro: se a remocao do arquivo falhar, o registro fica
      e a limpeza do dia seguinte tenta de novo (nunca sobra arquivo "orfao" sem registro);
    - arquivo que ja nao existe nao e erro;
    - uma tarefa com problema nao impede as demais.

  Roda dentro do proprio processo da API (mesmo modelo do processamentoService): o servidor precisa
  estar no ar as 07:00. Se estiver parado nessa hora, a limpeza acontece na proxima 07:00.
*/
const fs = require("fs");
const tarefaData = require("../data/complementar/tarefaData");
const { caminhoArquivo } = require("./processamentoService");

const DIAS_RETENCAO = 3;
const HORA_EXECUCAO = 7; // 07:00
const FUSO = "America/Sao_Paulo";

/* milissegundos ate a proxima HORA_EXECUCAO:00 no fuso de Sao Paulo (hoje, se ainda nao passou; senao amanha) */
function msAteProximaExecucao(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-GB", {
    timeZone: FUSO,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(agora);
  const v = (tipo) => Number(partes.find((p) => p.type === tipo).value);
  const segundosDoDia = v("hour") * 3600 + v("minute") * 60 + v("second");

  let falta = HORA_EXECUCAO * 3600 - segundosDoDia;
  if (falta <= 0) falta += 24 * 3600;
  return falta * 1000 - agora.getMilliseconds();
}

async function limparTarefasAntigas(dias = DIAS_RETENCAO) {
  const resumo = { registros: 0, arquivos: 0, falhas: 0 };
  try {
    const antigas = await tarefaData.solicitadasAntes(dias);
    for (const t of antigas) {
      try {
        const arquivo = caminhoArquivo(t.name_file);
        if (fs.existsSync(arquivo)) {
          await fs.promises.rm(arquivo, { force: true });
          resumo.arquivos++;
        }
        await tarefaData.excluir(t.id);
        resumo.registros++;
      } catch (err) {
        resumo.falhas++;
        console.error(`Limpeza de tarefas: falha na tarefa ${t.id}:`, err);
      }
    }
    console.log(
      `Limpeza de tarefas (> ${dias} dias): ${resumo.registros} registro(s) e ${resumo.arquivos} arquivo(s) removidos` +
        (resumo.falhas ? `, ${resumo.falhas} falha(s)` : "") +
        ".",
    );
  } catch (err) {
    console.error("Erro na limpeza diária de tarefas:", err);
  }
  return resumo;
}

let timer = null;

function startLimpezaTarefas() {
  if (timer) return; // ja iniciado
  const agendar = () => {
    const espera = msAteProximaExecucao();
    timer = setTimeout(async () => {
      await limparTarefasAntigas();
      agendar();
    }, espera);
    timer.unref?.();
    console.log(`Limpeza diária de tarefas agendada para daqui a ${Math.round(espera / 60000)} min (07:00).`);
  };
  agendar();
}

function stopLimpezaTarefas() {
  if (timer) clearTimeout(timer);
  timer = null;
}

module.exports = { startLimpezaTarefas, stopLimpezaTarefas, limparTarefasAntigas, msAteProximaExecucao, DIAS_RETENCAO };
