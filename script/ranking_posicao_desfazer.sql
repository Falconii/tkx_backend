/*
  DESFAZ  script/ranking_posicao.sql  (remove participantesv2.posicao)

  IMPORTANTE: rode na MESMA janela/banco em que o ranking_posicao.sql foi executado por engano.

  Trava de seguranca: se existir qualquer valor preenchido em posicao, o script PARA sem apagar nada
  (a coluna nova nasce vazia; valor preenchido significa que ja era usada por alguem).
  Idempotente (pode rodar de novo).
*/
BEGIN;

SET LOCAL lock_timeout = '10s';

DO $$
DECLARE
    preenchidos bigint;
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.columns
                WHERE table_schema = 'public' AND table_name = 'participantesv2' AND column_name = 'posicao') THEN
        EXECUTE 'SELECT count(*) FROM public.participantesv2 WHERE posicao IS NOT NULL' INTO preenchidos;
        IF preenchidos > 0 THEN
            RAISE EXCEPTION 'posicao tem % valor(es) preenchido(s): nada foi apagado. Confira antes de remover.', preenchidos;
        END IF;
    END IF;
END $$;

ALTER TABLE public.participantesv2 DROP CONSTRAINT IF EXISTS participantesv2_posicao_ck;
ALTER TABLE public.participantesv2 DROP COLUMN IF EXISTS posicao;

COMMIT;
