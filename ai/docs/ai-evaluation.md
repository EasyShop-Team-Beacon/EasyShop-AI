# AI evaluation method

The combined reviewed CSVs are the source set. Each run reports overall, English and Pidgin intent accuracy; relevant entity precision/recall/F1; query/status accuracy; task success; buyer interpretation; fallback source; latency where available; and every failed ID.

Targets are overall intent >90%, Pidgin >80%, text p95 <5 seconds, voice response <10 seconds and exact KPI worked cases. Deterministic fallback and live-provider results must never be merged or mislabeled. Voice reports must separate raw STT accuracy from pipeline-normalized recovery. Correct labels are not changed merely to match output.

Run 8 used 239 rows and achieved 100% deterministic intent accuracy. Live-provider and fresh raw-voice evidence remain separate open gates.
