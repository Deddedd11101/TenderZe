## Packages
@hello-pangea/dnd | For robust, accessible Kanban board drag and drop
date-fns | For human-readable date formatting and calculations
clsx | For conditional class name merging
tailwind-merge | For resolving Tailwind class conflicts

## Notes
- Using @hello-pangea/dnd for drag-and-drop interactions to manage Kanban columns and cards.
- The UI implements a "Dark Mode Professional" aesthetic with pastel accents using CSS variables.
- Date fields are coerced to `Date` objects on the frontend for rendering and formatting.
- Tenders order and columnId are updated optimistically on drop, then synced to the backend.
