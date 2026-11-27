// Teste de regressao: nenhuma funcao da camada de dados pode deixar texto hostil virar comando SQL.
// Rodar na pasta do backend:  node test/sqlHostil.js   (usa banco FALSO; nada e gravado)
const fs = require("fs"), assert = require("assert");
let rec = [];
const reg = (rel, e) => { const f = require.resolve(rel); require.cache[f] = { id: f, filename: f, loaded: true, exports: e }; };
const fake = new Proxy({}, { get: (_, k) => (...a) => { if (k === "tx" || k === "task") return a[0](fake); if (typeof a[0] === "string") rec.push(a[0]); return Promise.resolve(k === "any" || k === "manyOrNone" ? [] : null); } });
reg("../infra/database", fake);
const NUM = /^(id|id_\w+|\w*_id|user_\w+|pagina|tamPagina|grupo|nro\w*|codigo|total\w*|qtd\w*|linhas\w*|inscricao|contador|limite|hierarquia)$/i;
const S = "x'); DROP TABLE usuarios; --", N = "1 OR 1=1";
const objeto = () => new Proxy({}, { get: (_, k) => (typeof k !== "string" ? undefined : k === "orderby" ? "000001" : k === "sharp" ? false : NUM.test(k) ? N : S) });
const nomes = (fn) => { const s = fn.toString(); const m = s.match(/^(?:async\s*)?function\s*\w*\s*\(([^)]*)\)/) || s.match(/^(?:async\s*)?\(([^)]*)\)\s*=>/) || s.match(/^(?:async\s*)?(\w+)\s*=>/); return m ? m[1].split(",").map((x) => x.trim().replace(/=.*/, "")).filter(Boolean) : []; };
const OBJ = /^(params|parametros|parametro|p|obj|dados|[a-z]+_?model|usuario|evento|categoria|empresa|participante\w*|entrega\w*|cabplanilha|detplanilha|planilha|link|token|tarefa|grupo\w*|usuario_evento|categoriacontador\w*|det|cab)$/i;
const vazou = (sql) => { const i = sql.indexOf("DROP TABLE"); if (i >= 0 && (sql.slice(0, i).match(/'/g) || []).length % 2 === 0) return "DROP fora de aspas"; if (/\bOR 1=1/.test(sql)) return "numero hostil entrou no SQL"; return null; };
(async () => {
  let n = 0, bloqueadas = 0, executadas = 0; const ruins = [];
  for (const d of ["data", "data/complementar"]) for (const f of fs.readdirSync(d).filter((x) => x.endsWith(".js"))) {
    const m = require("../" + d + "/" + f);
    for (const nome of Object.keys(m)) {
      if (typeof m[nome] !== "function") continue;
      rec = []; n++;
      const args = nomes(m[nome]).map((a) => (OBJ.test(a) ? objeto() : NUM.test(a) ? N : S));
      try { await m[nome](...args); executadas++; } catch (e) { if (e.name === "ErroSql") bloqueadas++; }
      for (const s of rec) { const r = vazou(s); if (r) ruins.push(`${d}/${f} ${nome}: ${r}`); }
    }
  }
  console.log(`funcoes testadas com dados hostis: ${n} | bloqueadas antes do banco: ${bloqueadas} | executadas (texto escapado): ${executadas} | VAZAMENTOS: ${ruins.length}`);
  ruins.slice(0, 20).forEach((x) => console.log("  " + x));
  process.exit(0);
})();
