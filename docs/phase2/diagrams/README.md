
# Olive Table - System Design Diagrams

Phase 2 | Software Engineering Project

## Overview

This directory contains the UML diagrams, database design,
and system architecture of the Olive Table restaurant website.

## Diagram Index

| Diagram | View | Vector | Edit |
| --- | --- | --- | --- |
| 01. Use Case | [PNG](exports/01-use-case.png) | [SVG](exports/01-use-case.svg) | [Draw.io](source/01-use-case.drawio) |
| 02. Class | [PNG](exports/02-class.png) | [SVG](exports/02-class.svg) | [Draw.io](source/02-class.drawio) |
| 03. Checkout Sequence | [PNG](exports/03-checkout-sequence.png) | [SVG](exports/03-checkout-sequence.svg) | [Draw.io](source/03-checkout-sequence.drawio) |
| 04. Booking Sequence | [PNG](exports/04-booking-sequence.png) | [SVG](exports/04-booking-sequence.svg) | [Draw.io](source/04-booking-sequence.drawio) |
| 05. Database ERD | [PNG](exports/05-database-erd.png) | [SVG](exports/05-database-erd.svg) | [Draw.io](source/05-database-erd.drawio) |
| 06. System Architecture | [PNG](exports/06-system-architecture.png) | [SVG](exports/06-system-architecture.svg) | [Draw.io](source/06-system-architecture.drawio) |

[All six editable pages in one Draw.io file](source/Olive_Table_All_Diagrams.drawio).

To edit, open diagrams.net, choose **Open Existing Diagram**, and select a `.drawio` file. Use PNG in Word or slides. Use SVG for sharp zoom and print.

[Simple discussion notes and source references](notes.md).

## Directory Structure

- `source/`: Editable Draw.io diagram files.
- `exports/`: SVG and PNG diagrams for documentation and presentation.

## Design Conventions

- Green: current code or component.
- Amber with a dashed border: planned feature or planned UI.
- Gray: external service, file, or note.
- Dashed lines: read the local label; they can mean a sequence reply, a logical link, or a planned flow.
- Language: English
- Modeling notation: UML and ERD
- Modeling tool: Draw.io

## Related Documentation

- [Software Requirements Specification](../srs.md)
- [API Documentation](../api.md)
- [Phase 2 Plan](../plan.md)
- [Shopping Cart Documentation](../cart.md)

## Live Application

https://olive-table.atefclouds.workers.dev

## Scope

The diagrams describe the Phase 2 system design.
Planned functionality must be distinguished from
verified implementation.

Updated: 21 December 2026. Booking APIs exist; booking screens are planned. Menu sort, price range, dish details, diet filter, favorites, and comparison are planned. Actions checks and deployment are verified on main. Browser gating, automated migrations, and post-deploy checks are in review.

The Class Diagram is a conceptual model, not a list of JavaScript class declarations. The ERD separates actual D1 tables from Clerk users and the static menu file. These drawings document design; they do not prove that a feature is finished.
