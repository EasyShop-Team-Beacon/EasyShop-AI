# Day 15 failure analysis

Run 7 exposed 13 intent/entity misses: six English and seven Pidgin. Root causes were missing narrow routes for debt, delivery fee, flyer, dashboard and explicit price approval; rule ordering around debt payment; obsolete entity labels; and decimal unit-cost truncation.

The first run-8 audit then exposed older Day 1 entity expectations that conflicted with the frozen Day 13 contracts, two intended low-confidence reminder rows, and dispute rows being evaluated through generic NLU instead of the production dispute route. Those were corrected transparently. The final run reports no intent, expected-entity or confidence-branch failure.

No correct label was changed to disguise a model miss. Contract corrections align credit sale, debt paid, supplier purchase, top-customer query and pause reminder with `backend-tier2-secondhalf.md`. PG-007 is the only wording change and requires renewed native-speaker approval before commit.
