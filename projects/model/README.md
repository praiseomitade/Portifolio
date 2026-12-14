# Enterprise Data Modeling

How can sales, returns and inventory share dimensions without double counting? The Crestline design maps 16 relationships across nine tables.

## Start with the grain

A sales line, a return and an inventory snapshot describe different events. Keeping them in separate fact tables prevents a join from multiplying sales or adding inventory balances across dates.

## Check the relationships

The supplied validation report records 27 passing checks across 97,029 synthetic rows. It checks dimension keys, fact references, links between returns and sales, and the uniqueness of inventory snapshots.

## Know the limits

The dashboard is a mockup. Expected measure values were calculated separately. The DAX expressions were not run in Power BI. The Excel reference lists table sizes and reported validation counts.


## Downloads

- [Case study](case-study.pdf)
- [Model reference](model.xlsx) — new Excel edition based on project evidence.
- Project images are included as PNG files.
