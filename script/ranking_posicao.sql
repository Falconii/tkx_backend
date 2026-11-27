/*
  RANKING POR CATEGORIA  (participantesv2.posicao)

  posicao = colocacao do participante DENTRO da categoria dele (1, 2, 3...).
  NULL = sem classificacao (nao completou, desclassificado, ranking ainda nao importado).
  Empate: duas pessoas da mesma categoria podem ter a mesma posicao.

  O valor e gravado so pela importacao do ranking; o cadastro/edicao de participante nao mexe nele.

  ORDEM: rode ESTE script ANTES de subir o backend novo (a consulta de participantes passa a ler a coluna).
  Depois, rode uma vez (na pasta tkx_backend):  node configrelatorios.js participantev201
  Idempotente (pode rodar de novo).
*/
BEGIN;

SET LOCAL lock_timeout = '10s';

ALTER TABLE public.participantesv2 ADD COLUMN IF NOT EXISTS posicao int4 NULL;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'participantesv2_posicao_ck') THEN
        ALTER TABLE public.participantesv2
            ADD CONSTRAINT participantesv2_posicao_ck CHECK (posicao IS NULL OR posicao > 0);
    END IF;
END $$;

COMMENT ON COLUMN public.participantesv2.posicao IS 'Posicao no ranking dentro da categoria; NULL = sem classificacao';

COMMIT;
