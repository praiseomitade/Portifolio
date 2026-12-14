# Enterprise Data Modeling

A proposed finance model connects budgets and actuals across four departments. The example uses synthetic data to show why higher revenue can still leave operating profit below budget.

**Methods** · Dimensional modeling · SQLite · Python · DAX design

## Defining one row

Each of the 96 synthetic records represents one department in one month. The proposed FactFinance table links to DimDate and DimDepartment through two one-to-many relationships.

## Checking the result

The study reports Python aggregation and an independent SQLite check. Subtracting cost of goods sold and operating expenses from revenue explains how costs can outweigh a favorable revenue variance.

## Implementation scope

The report proposes DAX measures and a star schema. The diagram illustrates that proposal. No native Power BI model or executed DAX results are included.

## Files

- [Case study](index.html)
- [Finance case study · PDF](case-study.pdf)
