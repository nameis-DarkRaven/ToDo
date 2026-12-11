# Initial Project Design

## Summary of your project purpose and goals (words and pictures — help classmates quickly grasp your project)

When you open the app, you are presented with a default set of to-do modules, regular to-do lists, due date calendar, to do calendar, a weekly calendar, and notes. However, you can make your workspace your own. Add prebuilt modules from the academic or home module collections or build your own. Feel free to change the color scheme from light to dark, soft to vibrant, or whatever suites you. Don't remember what you planned to do today? Ask with the search bar that will perform a semantic search either workspace-wide or filtered to specific priorities, modules, or module collections. See what you need to do at a glance.

## Initial ERD sketching the data your project will use

![Initial ERD](Diagrams/InitialErdAi.webp)

## Rough system design diagram (technologies as shapes, interactions as arrows, can be a picture of a drawing on paper if you'd like)

```mermaid
flowchart LR
    U[User] -->|Uses app| B[Web browser]
    B -->|HTTPS requests| N[Next.js app on Vercel]

    N -->|Sign in / verify session| A[Supabase Auth]
    N -->|Read and write app data| P[(Supabase PostgreSQL)]
    P -->|Enforce user access with RLS| P

    N -->|Create or update task embedding| E[Embedding model API]
    E -->|Return task or query vector| N
    N -->|Store vectors / semantic search| V[pgvector extension]
    V -->|Matching task IDs| P
    P -->|Authorized task results| N
    N -->|Search results and app data| B
```

## Initial daily goals from now through end of class

| Date  | Goal                                             |
| ----- | ------------------------------------------------ |
| 11/19 | Initial Project Design                           |
| 11/23 | Start coding                                     |
| 11/28 | Rough web app completed. Only final tweaks left. |
| 12/5  | Finished web app                                 |

### Updated Daily Goals

| Date | Goal                                             |
| ---- | ------------------------------------------------ |
| 12/2 | Finished initial project UI design               |
| 12/4 | Have started coding                              |
| 12/8 | Rough web app completed. Only final tweaks left. |
| 12/9 | Finished web app - done by 3:30pm                |

## Optional: rough UX sketches if applicable

![Light Mode Default](../FigmaDesigns/FigmaWireframes/WorkspaceDefaultLight.png)
![Light Mode Module Library](../FigmaDesigns/FigmaWireframes/ModuleLibraryLight.png)
![Light Mode Academic](../FigmaDesigns/FigmaWireframes/AcademicLight.png)
![Dark Mode Default](../FigmaDesigns/FigmaWireframes/WorkspaceDefaultDark.png)
![Dark Mode Module Library](../FigmaDesigns/FigmaWireframes/ModuleLibraryDark.png)
![Dark Mode Academic](../FigmaDesigns/FigmaWireframes/AcademicDark.png)

[Figma](https://www.figma.com/design/HdHtwlUgD0DpDsdeIGIUsq/ToDo?node-id=0-1&t=Xfa9YxvCNt4JvHn2-1)
