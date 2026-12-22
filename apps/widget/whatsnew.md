## 2.8.5

### Fixes

- Milestones can be placed on days off when edited, dragged or added, or when their calendar changes
- Milestone dates are shifted by one day in `inclusiveEnd` mode
- Editor tabs and the close button are missing in read-only mode
- Dates land a day early in timezones west of UTC and at UTC+13/+14
- Working days on daylight saving days are counted one short
- Scale cells and dragged task bars are misaligned after a daylight saving day
- Team load percentage is 0 or measured on the previous day in timezones west of UTC

## 2.8.4

### Fixes

- Reloading tasks doesn't clear the selection
- Summary progress inside a collapsed branch stays stale when `inactiveTasks` is toggled
- Month boundary jumps inside the week while zooming
- Gantt and ResourceLoad scales desync while zooming
- Context menu actions include the selected placeholder row
- Tasks text is selected by the browser while dragging tasks in Safari
- Finish-side links with positive lag finish one working day late
- No spacing between the Editor top bar and its content
- The Copy toolbar button shows "Ctrl+V" as its hotkey
- Custom grid cells and header cells get the Grid api instead of the Gantt api
- Imprecise type definitions for custom grid cells, grouping, `activeTask`, scroll modes and `schedule-tasks`
- Module resolution breaks in strict ESM setups

## 2.8.3

### Updates

- Native TypeScript support with types generated from the component sources

### Fixes

- A custom cell in the editor config of the resources column is replaced by the default one
- `highlightTime` type does not allow scale units other than "day" and "hour"
- Store and data provider do not declare their runtime dependencies
- `taskTemplate` is typed with the full `IApi`, while templates get only the inner api
- Store types do not allow null for unscheduled task dates, segments and the `show-editor` / `filter-tasks` actions
- `serialize()` returns a union of all collection types instead of the requested one
- Locales package has no types

## 2.8.2

### Fixes

- Unscheduled state is incorrect with auto summary convertions
- Links are not redrawn after after replacing data
- Impossible to perform bulk open/close operations
- Summary `autoConvert`: an empty summary stays when its last child is moved out
- Summary `autoProgress`: progress is not shown after inactiveTasks is toggled
- SSR crash in Resizer onDestroy
- Critical path crashes with unscheduled tasks
- Dragging a summary does not move the subtasks slack bars
- Adding a task to a closed lazy branch does not load its other children

## 2.8.1

### Fixes

- Editing a task outside the scheduling graph reschedules the project from its start
- Undo after dragging a summary task does not restore its subtasks
- The "Show conflicts" toolbar button is visible when there are no conflicts
- Community version throws an error due to progress line undefined state

## 2.8.0

### New features

- Inclusive end dates: end dates are shown as the last day of a task
- Secondary grid panel to the right of the chart | PRO feature
- Auto scheduling
    - Faster auto scheduling and bulk updates | PRO feature
    - Scheduling with all 4 link types | PRO feature
    - Constraints | PRO feature
    - Scheduling conflicts reporting UI | PRO feature
    - Deadlines | PRO feature
    - Inactive tasks | PRO feature
    - Manually scheduled tasks | PRO feature
- Timeline
    - Progress line | PRO feature
    - S-curve | PRO feature
- Data operations
    - Adding tasks via a placeholder row | PRO feature
    - Moving tasks between groups by drag and drop | PRO feature
    - Ability to add new tasks by drag-n-drop from outside components
    - The `locateTask` helper to find the task under the pointer in drag-n-drop handlers
- Resources
    - Histogram mode of the Resource load chart | PRO feature
    - Assigning resources by dragging them from the Resource load chart | PRO feature
    - Scheduling tasks by resource calendars | PRO feature
    - Export of resources and assignments | PRO feature
- Support of multi-user editing (real-time updates)

### Updates

- Simplified model of unscheduled tasks: removing the start date unschedules the task | PRO feature
- Scheduling unscheduled tasks by drag-n-drop in the chart area | PRO feature
- Preventing invalid links in the UI | PRO feature

### Fixes

- Gantt fails to load projects with long task chains
- Incorrect header height of collapsed grid
- Filtering does not work for grouped tasks
- Task updates incorrectly set `unscheduled` for summary tasks
- Drag-n-drop between groups based on duration incorrectly changes `duration`
- On load performance with state derivation and dates
- Undo/redo with auto scheduling doesn't snap to dates correctly
- Deleting branches with subtasks throws errors
- A single edit is recorded as several undo steps
- Summary task dates are stale after lazy load into a branch
- Undo does not remove fields added by an edit
- MS Project export ignores the `durationUnit` setting and treats hour durations as days
- Link lag is lost during export to and import from MS Project
- A task without its own dates takes them from its baseline on import from MS Project
- Import from MS Project treats a single baseline with any number as the primary one
- Task fields are exported to MS Project out of the MSPDI schema order
- Trim inner fields and duplicated data from the export payload
- Copying a task ignores link lag
- Clearing link lag does not reschedule tasks
- Split task segments are sometimes incorrect
- Undo after auto-scheduling moves tasks that weren't part of the change
- Provider debounce drops earlier partial task updates
- Silent summary updates do not go to the server
- Task update sends old dates after auto-scheduling
- Assignments removed on a change to summary do not go to the server
- Summary tasks are saved in the middle of task dragging
- Stale state after executing "import-tasks" or prop changes
- Zoom levels include custom scale units
- Repeated `registerScaleUnit` duplicates the unit

## 2.7.3

### Fixes

- Grid and chart rows get out of sync after indent / outdent operations

## 2.7.2

### Fixes

- Setting link lag breaks task dates
- Editor allows negative values for split tasks segments
- Undoing "delete-task" action does not restore assignments for this task
- The "copy-task" action does not copy task assignments
- The `readonly` settings does not block grid inline editors
- Initial auto scheduling pass is added to history and can be undone
- Clipboard keeps ids of deleted tasks
- Tasks after undo/redo with enabled autoscheduling don't snap to dates correctly
- History is not reset when links, resources or assignments are replaced
- History handlers are active after disabling undo/redo at run time
- Undo/redo replay triggers auto scheduling
- Context menu references the previous task
- Copy and paste of parent branches duplicates child tasks
- Grid cell padding are misaligned
- Fonts cannot be fully switched off from theme settings

## 2.7.1

### Fixes

- Better performance with links rendering
- Zoom cannot start from Resource load view
- Auto scheduling and summary `autoProgress` trigger infinite loop
- Focus on Grid header and body cells is lost / unstable
- Undo of the "move-task" action doesn't work after task was moved to a different branch
- Cell width gets a fractional value when scale start/end are set
- Newly added task is not rendered correctly after update
- `highlightTime` can be used only with day / hour minimal scale unit
- Incorrect marker position when zooming out to year scale

## 2.7.0

### New features

- Resource management | PRO feature
    - Visualizing and assigning resources | PRO feature
    - Resource load chart | PRO feature
    - Resource assignment handling in the Go backend | PRO feature
    - Grouping tasks by resources | PRO feature
    - Individual calendars for resources | PRO feature
- Individual calendars for tasks | PRO feature
- Grouping tasks by any field | PRO feature
- WBS codes | PRO feature
- Enhanced Editor UI with tabs for details
- Tooltips for links

### Updates

- Calendar JSON definition for serialization | PRO feature
- Dynamic rendering of the timescale
- Enhanced Tooltip with detailed settings
- Sticky text in scale cells to ensure that it is always visible
- Improved auto scheduling with summary tasks | PRO feature

### Fixes

- Export of tasks with calendar shows incorrect dates
- Zooming and scrolling in long scales is too slow and crashes
- Tree markers are lost after clearing filters
- Excessive `render-data` calls on horizontal scrolling
- Hover area for links is too small

### Breaking changes

- Calendar is defined not via explicit instance creation, but by plain config
- Tooltip content receives `{ api, data }` instead of `{ task, segmentIndex }`

## 2.6.1

### Fixes

- Gantt fails to initialize in SvelteKit with server-side rendering
- Incorrect handling of rollups in Datastore
- Incorrect height of sidebar Editor

## 2.6.0

### New features

- Ability to filter data by API calls
- Ability to filter data via header filters
- Integration with SVAR Filter
- Calculating and visualizing slack | PRO feature
- Rollups | PRO feature

### Updates

- Ability to scroll to a specific date with the "scroll-chart" action
- "resize-chart" action is added to monitor widget dimensions

### Fixes

- Export to PNG/PDF: incorrect link positions
- The "scroll-chart" action does not scroll to provided coordinates
- Chart and grid are sometimes misaligned when vertical scroll appears
- Incorrect visible date during zooming
- Gantt fails to initialize in SvelteKit with server-side rendering

### Breaking changes

- "expand-scale" action is removed

## 2.5.2

### Fixes

- Incorrect grid width after expanding and collapsing it with all column fixed
- Narrow scale does not expand when grid is collapsed by clicking
- Tooltips are not shown for segments
- Zoom speed is too high with laptop trackpad
- Task reordering, opening and closing fails in case of integer string id

## 2.5.1

### Fixes

- Exported `version` is undefined
- Task duration and start date and incorrect during drag-n-drop on some scales

## 2.5.0

### New features

- Server-side export to PNG, PDF, XLSX, MS Project | PRO feature
- Client-side export and import from MS Project | PRO feature
- Auto calculation of progress for summary tasks | PRO feature
- Auto conversion of parent tasks to summary tasks | PRO feature

### Fixes

- Scale is expanded left with a small dataset during screen resizing
- Markers ignore scale boundaries
- Delete link placeholder is misplaced sometimes
- Task bars cannot be resized with "minute" lengthUnit
- Dimensions of summary tasks with subtasks are not correctly calculated during drag-n-drop

## 2.4.4

### Fixes

- Splitting a task is limited to last segment

## 2.4.3

Community license changed from GPL to MIT

### Fixes

- Incorrect initial values for calendar and markers
- PRO types are excluded from MIT version

## 2.4.2

### Fixes

- Incorrect types

## 2.4.0

### New features

- Basic auto scheduling | PRO feature
- Handling of invalid links | PRO feature
- Critical path calculation | PRO feature
- Global calendar to define working schedule | PRO feature
- Unscheduled tasks | PRO feature
- Vertical markers on timeline | PRO feature
- Baselines | PRO feature
- Split tasks | PRO feature
- Undo/redo | PRO feature
- Ability to remove links from Chart UI
- Locale-based scale formatting

### Updates

- Resizer line can be dragged to expand current display mode

### Fixes

- Summary task size is sometimes incorrect while dragging
- Excess reactivity triggers during zooming
- ContextMenu css cannot be set
- Editing tasks breakes dynamic width of narrow scales cells

### Breaking changes

- Scales format string is changed from date-fns to SVAR locale
- Fullscreen helper is moved to SVAR Svelte Core

## 2.3.0

### New features

- TypeScript definitions

### Fixes

- Chart renders bars inaccurately on quarter scale
- Impossible to provide custom markup for "text" and "action" columns

## 2.2.1

### Fixes

- Correct dependencies

## 2.2.0

### New features

- Ability to define "hour" duration unit
- Ability to define "minute" length unit
- Ability to create custom scale units
- `autoScale` property to configure `start`/`end` scale behaviour
- Standalone sidebar and modal Editor
- Ability to validate fields in the Editor
- Hotkeys for common actions and navigation
- Multi-sorting for table columns
- Headermenu to hide table columns
- Inline editors for table cells
- Ability to expand/collapse table and chart via buttons

### Updates

- Chart grid expands to widget height

### Fixes

- Summary is not always adjusted to kids when task type changes
- Unnecessary focus over chart area
- Task position is not sent to backend on adding
- Reordered task appears after deleting
- Node painting logic enhanced

### Breaking changes

- Default sidebar editor and `editorShape` property is removed, use standalone Editor instead
- Table action column id is changed from "action" to "add-task"

## 2.1.1

### Fixes

- Regression with table and chart alignment
- Regression with fullscreen functionality
- Right and center alignment does not apply to header cells

## 2.1.0

### Updates

- Ability to use custom HTML in column cells
- Optimizing inner zoom and scale logic

### Fixes

- Impossible to use numeric id for Toolbar and Menu options

## 2.0.1

### New features

- Svelte 5 support

## 1.2.0

- Released under GPLv3

## 1.1.0

### New features

- Summary tasks
- Sorting Grid columns
- Batch mode for DataProvider to handle mass operations
- `sort-tasks` action is added
- POST /{batchURL} route is added
- `columns` property is extended with the `sort` parameter
- `minCellWidth` and `maxCellWidth` settings are added to the `zoom` property
- `update-task` and `copy-task` actions are extended with the `eventSource` parameter
- `source` parameter is added to the "move-task" and "delete-task" actions
- RestDataProvider config has the `batchUrl` property
- New parameters (`source` and `lazy`) added to the "copy-task" action

### Updates

- Common minCellwidth and maxCellWidth for zoom levels
- Skipping meaningless actions in Context Menu and Toolbar

### Fixes

- Scroll in Grid is not smooth
- Impossible to resize chart bars on the left more than for one cell
- When a branch is removed, only links of the parent task are removed
- Unstable move down behaviour: tasks are inserted in wrong positions
- Resizing columns: horizontal scrollbar does not appear
- Text of tasks is higher than a dragged bar during reordering
- Last task is misplaced after reordering when there are few tasks
- Reordering of tasks with child tasks is broken
- Impossible to define cellWidth if default zoom is enabled
- Data is removed from task object after the "update-task" operation
- Outdenting does not work for 3rd-level tasks
- Auto scale is calculated incorrectly if the last task is a milestone
- Parent task is not always opened after adding a new task
- Task start date is not set according to the top-level target task
- Zooming in and out between levels does not work correctly

## 1.1

### New features

- Summary tasks
- Sorting Grid columns
- Batch mode for DataProvider to handle mass operations
- New "sort-tasks" action is added
- New POST /{batchURL} route is added
- The `columns` property is extended with the `sort` parameter
- The `minCellWidth` and `maxCellWidth` settings are added to the `zoom` property
- The "update-task" and "copy-task" actions are extended with the `eventSource` parameter
- The `source` parameter is added to the "move-task" and "delete-task" actions
- RestDataProvider config has the `batchUrl` property
- New parameters (`source` and `lazy`) added to the "copy-task" action

### Updates

- Common minCellwidth and maxCellWidth for zoom levels
- Skipping meaningless actions in Context Menu and Toolbar

### Fixes

- Scroll in Grid is not smooth
- Impossible to resize chart bars on the left more than for one cell
- When a branch is removed, only links of the parent task are removed
- Unstable move down behaviour: tasks are inserted in wrong positions
- Resizing columns: horizontal scrollbar does not appear
- Text of tasks is higher than a dragged bar during reordering
- Last task is misplaced after reordering when there are few tasks
- Reordering of tasks with child tasks is broken
- Impossible to define cellWidth if default zoom is enabled
- Data is removed from task object after the "update-task" operation
- Outdenting does not work for 3rd-level tasks
- Auto scale is calculated incorrectly if the last task is a milestone
- Parent task is not always opened after adding a new task
- Task start date is not set according to the top-level target task
- Zooming in and out between levels does not work correctly

## 1.0

### Initial features

- Fast behavior and clear API
- Configurable Grid columns
- Configurable Chart scales and cell sizes
- Task types:"project", "task", "milestone" and custom
- Baselines
- Holiday and custom markers in Chart area
- Configurable Editor panel
- Configurable Context Menu and Toolbar
- Tooltips for tasks in Chart area
- Readonly mode
- Fullscreen mode
- Wouse-wheel zooming in Chart area
- Responsive behaviour of Grid area
- Localization of labels and dates
- Ready-made DataProvider to intergate with server
