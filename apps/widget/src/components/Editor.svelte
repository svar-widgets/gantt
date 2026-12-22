<script lang="ts">
	import {
		getContext,
		setContext,
		untrack,
		type ComponentProps,
	} from "svelte";
	import {
		Editor as BaseEditor,
		registerEditorItem,
	} from "@svar-ui/svelte-editor";
	import { registerToolbarItem } from "@svar-ui/svelte-toolbar";
	import { Locale, Tabs } from "@svar-ui/svelte-core";
	import {
		defaultConstraintTypes,
		getEditorItems,
		prepareEditTask,
		getEditorButtons,
		filterEditorButtons,
		getDateEditorButtons,
		toInclusiveTask,
		fromInclusiveTask,
	} from "@svar-ui/gantt-store";
	import { dateToString, locale } from "@svar-ui/lib-dom";
	import type { ILocale } from "@svar-ui/lib-dom";
	import type { IApi, ITask, TID } from "@svar-ui/gantt-store";
	import type { IEditorAction, IEditorSectionChange } from "../types.js";
	import { en } from "@svar-ui/gantt-locales";
	import { en as coreEn } from "@svar-ui/core-locales";

	import {
		RichSelect,
		Slider,
		Counter,
		TwoState,
		Checkbox,
	} from "@svar-ui/svelte-core";
	import Links from "./editor/Links.svelte";
	import DateTimePicker from "./editor/DateTimePicker.svelte";
	import Resources from "./editor/Resources.svelte";
	import Segments from "./editor/Segments.svelte";
	import Constraint from "./editor/Constraint.svelte";

	registerEditorItem("select", RichSelect);
	registerEditorItem("date", DateTimePicker);
	registerEditorItem("twostate", TwoState);
	registerEditorItem("slider", Slider);
	registerEditorItem("counter", Counter);
	registerEditorItem("links", Links);
	registerEditorItem("links", Links, { readonly: true });
	registerEditorItem("checkbox", Checkbox);
	registerEditorItem("resources", Resources);
	registerEditorItem("resources", Resources, { readonly: true });
	registerEditorItem("segments", Segments);
	registerEditorItem("segments", Segments, { readonly: true });
	registerEditorItem("constraint", Constraint);
	registerToolbarItem("tabs", Tabs);

	type TBaseProps = ComponentProps<typeof BaseEditor>;
	type TItem = NonNullable<TBaseProps["items"]>[number];
	type TBar = TBaseProps["topBar"];
	type TChange = Parameters<NonNullable<TBaseProps["onchange"]>>[0];

	type Props = {
		api?: IApi;
		items?: TItem[];
		css?: string;
		layout?: string;
		readonly?: boolean;
		placement?: string;
		bottomBar?: TBar;
		topBar?: TBar;
		autoSave?: boolean;
		focus?: boolean;
		hotkeys?: { [key: string]: (ev: KeyboardEvent) => void } | false | null;
	};

	let l = getContext<ILocale | undefined>("wx-i18n");
	if (!l) {
		l = locale({ ...en, ...coreEn });
		setContext("wx-i18n", l);
	}
	const _ = l.getGroup("gantt");
	const i18nData = l.getRaw() as Record<string, any>;
	const f = i18nData.gantt?.dateFormat || i18nData.formats?.dateFormat;
	const dateFormat = dateToString(f, i18nData.calendar);

	let {
		api,
		items = [],
		css = "",
		layout = "default",
		readonly = false,
		placement = "sidebar",
		bottomBar = false,
		topBar = true,
		autoSave = true,
		focus = false,
		hotkeys = {},
	}: Props = $props();

	let reactiveState = $derived(api?.getReactiveState());

	const defBatch = "general";

	let activeTask = $derived(reactiveState?._activeTask ?? null);
	let taskId = $derived(reactiveState?.activeTask ?? null);
	let unscheduledTasks = $derived(reactiveState?.unscheduledTasks);
	let inactiveTasks = $derived(reactiveState?.inactiveTasks);
	let rollups = $derived(reactiveState?.rollups);
	let summary = $derived(reactiveState?.summary);
	let links = $derived(reactiveState?.links);
	let splitTasks = $derived(reactiveState?.splitTasks);
	let taskTypes = $derived(reactiveState?.taskTypes);
	let resources = $derived(reactiveState?.resources ?? null);
	let schedule = $derived(reactiveState?.schedule);
	let activeBatch = $state(defBatch);
	let compactMode = $derived(reactiveState?._compactMode);
	let styleCss = $derived($compactMode ? "wx-full-screen" : "");
	let deadlines = $derived(reactiveState?.deadlines);
	let criticalPath = $derived(reactiveState?.criticalPath);
	let inclusiveEnd = $derived(reactiveState?.inclusiveEnd);

	let baseItems = $derived(
		getEditorItems({
			unscheduledTasks: $unscheduledTasks,
			inactiveTasks: $inactiveTasks,
			rollups: $rollups,
			summary: $summary,
			taskTypes: $taskTypes,
			resources: $resources,
			splitTasks: $splitTasks,
			deadlines: $deadlines,
			schedule: $schedule,
			criticalPath: $criticalPath,
		})
	);
	let undo = $derived(reactiveState?.undo);

	type TActions = Map<TID, IEditorAction>;
	let linksActions = $state<TActions>(new Map());
	let taskChanges: Partial<ITask> | null = null;
	let assignmentsActions = $state<TActions>(new Map());
	let segmentsActions = $state<TActions>(new Map());
	let inProgress = $state<boolean | null>(null);

	let editorValues = $state<Record<string, any> | null>();
	let editorErrors = $state<Record<string, any> | null>(null);

	const externalValues: Record<string, any> = {
		taskAssignments: null,
	};
	let notSavedValues = $state<Record<string, any>>({ ...externalValues });

	let task = $derived.by(() => {
		if (!$activeTask) return null;
		const data = { ...$activeTask };

		if (readonly) {
			// preserve parent to differentiate between segment and task
			let values: Record<string, any> = { parent: data.parent };
			const shown = $inclusiveEnd
				? toInclusiveTask(data, api!.getTaskCalendar(data))
				: data;
			baseItems.forEach(({ key, comp }) => {
				if (comp !== "links" && comp !== "resources") {
					const value = shown[key];
					if (comp === "date" && value instanceof Date) {
						values[key] = dateFormat(value);
					} else if (comp === "slider" && key === "progress") {
						values[key] = `${value}%`;
					} else if (comp === "checkbox") {
						values[key] = !!value;
					} else if (comp === "constraint") {
						const kind = defaultConstraintTypes.find(
							t => t.id === value?.type
						);
						values[key] = kind
							? `${_(kind.label)}: ${dateFormat(value.date)}`
							: "";
					} else {
						values[key] = value;
					}
				}
			});
			return values;
		}
		return $inclusiveEnd
			? toInclusiveTask(data, api!.getTaskCalendar(data))
			: data;
	});

	// the form shows end-like dates under inclusiveEnd,
	// saves and app callbacks get the stored values behind them
	let storedValues = $state.raw<Partial<ITask> | null>(null);

	$effect(() => {
		editorValues = task;
		storedValues = $activeTask ? { ...$activeTask } : null;
	});

	$effect(() => {
		void $taskId;
		untrack(() => {
			linksActions = new Map();
			taskChanges = null;
			assignmentsActions = new Map();
			segmentsActions = new Map();
			editorErrors = null;
			inProgress = null;
			activeBatch = activeBatch || defBatch;
			notSavedValues = { ...externalValues };
		});
	});

	// items

	function normalizeItems(items: TItem[], area = "form"): TItem[] {
		if (!api || !items || !Array.isArray(items)) return items;
		return items
			.filter(b => {
				if (!storedValues) return true;
				return !b.isHidden || !b.isHidden(storedValues, api.getState());
			})
			.map(b => {
				const item = { ...b };
				if (item.items && Array.isArray(item.items)) {
					item.items = normalizeItems(item.items);
					return item;
				}
				if (area === "form" && !item.batch) {
					item.batch = defBatch;
				}

				if (
					["links", "resources", "segments"].includes(
						item.key as string
					) &&
					api
				) {
					item.api = api;
					item.autoSave = autoSave;
					if (item.key === "resources") {
						item.taskAssignments = notSavedValues.taskAssignments;
					} else if (item.key === "links") {
						if (!autoSave) item.edits = linksActions;
					} else if (item.key === "segments") {
						item.segments = notSavedValues.segments;
					}
					item.onextchange = handleExternalChange;
				}
				if (item.key === "constraint") item.task = editorValues;
				if (item.id === "tabs") {
					item.api = api;
					item.css = "wx-gantt-tabs";
					item.value = activeBatch;
					item.onchange = item.onchange || onTabChange;
				}

				if (item.comp === "slider" && item.key === "progress") {
					// the readonly Editor shows the value below the label
					item.labelTemplate = readonly
						? undefined
						: (value: number) => `${_(item.label!)} ${value}%`;
				}
				if (item.text) item.text = _(item.text);
				if (item.label) item.label = _(item.label);
				if (item.options) item.options = normalizeItems(item.options);

				if (item.config) item.config = { ...item.config };
				if (item.config?.placeholder)
					item.config.placeholder = _(item.config.placeholder);

				if (item.comp === "date" && api) {
					item.config = { ...item.config };
					item.config.buttons = getDateEditorButtons(
						item.key as string,
						$unscheduledTasks
					).map((b: string) => _(b));
				}

				if (
					storedValues &&
					item.isDisabled?.(
						storedValues,
						api.getState(),
						api.getTaskCalendar(storedValues!)
					)
				) {
					item.disabled = true;
				} else delete item.disabled;
				return item;
			});
	}

	const editorItems = $derived.by(() => {
		const eItems = items.length ? items : baseItems;
		return normalizeItems(eItems);
	});

	const editorBatches = $derived(new Set(editorItems.map(i => i.batch)));

	// Reset activeBatch
	// (ex. Segments removed when all segments merged/removed)
	$effect(() => {
		if (!editorBatches.has(activeBatch)) activeBatch = defBatch;
	});

	const editorKeys = $derived(editorItems.map(i => i.key));

	// keeps tabs and the close button, with spacers that align them
	function getReadonlyButtons(items: TItem[]): TItem[] {
		const kept = items.flatMap(item => {
			if (Array.isArray(item.items)) {
				const nested = getReadonlyButtons(item.items);
				return nested.length ? { ...item, items: nested } : [];
			}
			const keep =
				item.id === "tabs" ||
				item.id === "close" ||
				item.comp === "spacer";
			return keep ? item : [];
		});
		return kept.some(item => item.comp !== "spacer") ? kept : [];
	}

	function normalizeBar(
		bar: TBar,
		batches: Set<string | undefined>,
		type: string
	): Exclude<TBar, boolean | undefined> {
		bar = typeof bar !== "object" ? {} : { ...bar };
		if (!bar.items) {
			bar.items = getEditorButtons({
				resources: $resources,
				autoSave,
				splitTasks: $splitTasks,
				deadlines: $deadlines,
				criticalPath: $criticalPath,
				inactiveTasks: $inactiveTasks,
				schedule: $schedule,
			});
		}
		// copy all items, as the code below must not change the app's config
		bar.items = filterEditorButtons(bar.items, () => true) as TItem[];
		if (readonly) bar.items = getReadonlyButtons(bar.items);
		bar.items = filterEditorButtons(bar.items, item => {
			if (item.id === "tabs") {
				item.type = item.type || type;
				// filter options by batches and hide tabs with one tab
				item.options = item.options.filter((op: { id: string }) =>
					batches.has(op.id)
				);
				if (item.options.length < 2) return false;
			}
			return true;
		});
		bar.items = normalizeItems(bar.items!, "toolbar");
		if (!bar.layout) {
			const isColumn = bar.items.some(i => i.items);
			bar.layout = isColumn ? "column" : "row";
		}
		return bar;
	}

	let normalizedTopBar = $derived.by(() => {
		if (!topBar) return false;
		return normalizeBar(topBar, editorBatches, "top");
	});

	let normalizedBottomBar = $derived.by(() => {
		if (!bottomBar) return false;
		return normalizeBar(bottomBar, editorBatches, "bottom");
	});

	function handleExternalChange({
		view,
		event,
		values = {},
	}: IEditorSectionChange) {
		let { id, action, data } = event;
		let actions!: TActions;
		if (view === "links") actions = linksActions;
		else if (view === "resources") actions = assignmentsActions;
		else if (view === "segments") actions = segmentsActions;
		// edits to one link add up: a type change survives a later lag change
		const prev = actions.get(id);
		if (action === "update-link" && prev?.action === action)
			data = { ...data, link: { ...prev.data.link, ...data.link } };
		actions.set(id, { action, data });
		Object.keys(values).forEach(key => {
			notSavedValues[key] = values[key];
		});
	}

	function saveAll() {
		// removals, then link updates, then the task change: a link update is
		// checked against the saved task
		const edits = [...linksActions.values()].filter(e =>
			$links!.byId(e.data.id)
		);
		const steps = [
			...edits.filter(e => e.action === "delete-link"),
			...edits.filter(e => e.action !== "delete-link"),
		];

		const history = api!.getHistory();
		history?.startBatch();
		steps.forEach(({ action, data }) => api!.exec(action, data));
		if (taskChanges) save({ ...taskChanges });
		[assignmentsActions, segmentsActions].forEach(actions => {
			for (let [, value] of actions) {
				const { action, data } = value;
				api!.exec(action, data);
			}
		});
		history?.endBatch();
		taskChanges = null;
	}

	function deleteTask() {
		api!.exec("delete-task", { id: $taskId as TID });
	}

	function hide() {
		api!.exec("show-editor", { id: null });
	}

	function handleAction(ev: { item: TItem }) {
		const { item } = ev;
		if (item.id === "delete") {
			deleteTask();
		} else if (item.id === "save") {
			if (editorErrors) return;
			saveAll();
		}
		if (item.comp) hide();
	}

	function handleChange(ev: TChange) {
		const update = ev.update as Partial<ITask>;
		const key = ev.key as string;
		const { input } = ev;

		if (input) inProgress = true;

		const values = $inclusiveEnd
			? fromInclusiveTask(
					update,
					key,
					storedValues!,
					api!.getTaskCalendar(storedValues!)
				)
			: { ...update };
		storedValues = normalizeTask(values, key, input);
		ev.update = $inclusiveEnd
			? toInclusiveTask(storedValues, api!.getTaskCalendar(storedValues))
			: { ...storedValues };

		if (!autoSave) editorValues = ev.update;
		else if (!editorErrors && !input) {
			const item = editorItems.find(i => i.key === key)!;
			const v = update[key];
			const isValid = !item.validation || item.validation(v);
			if (isValid && (!item.required || v)) save({ ...storedValues });
		}
	}

	function normalizeTask(
		task: Partial<ITask>,
		key: string,
		input: boolean | undefined
	) {
		prepareEditTask(task, api!.getState(), api!.getTaskCalendar(task), key);
		if (!input) inProgress = false;
		return task;
	}

	function handleSave() {
		if (!autoSave) taskChanges = { ...storedValues };
	}

	function handleValidation(check: { errors: Record<string, any> | null }) {
		// get all errors after onchange action
		editorErrors = check.errors;
	}

	function save(values: Partial<ITask>) {
		delete values.links;
		delete values.data;

		if (
			editorKeys.indexOf("duration") === -1 ||
			(values.segments && !values.duration)
		)
			delete values.duration;

		const data: { id: TID; task: Partial<ITask>; inProgress?: boolean } = {
			id: $taskId as TID,
			task: values,
		};
		if (autoSave && inProgress) data.inProgress = inProgress;

		api!.exec("update-task", data);
	}

	const defaultHotkeys = $derived(
		$undo
			? {
					"ctrl+z": (ev: KeyboardEvent) => {
						ev.preventDefault();
						api!.exec("undo");
					},
					"ctrl+y": (ev: KeyboardEvent) => {
						ev.preventDefault();
						api!.exec("redo");
					},
				}
			: {}
	);

	function onTabChange(ev: { value: string }) {
		activeBatch = ev.value;
	}
</script>

{#if task}
	<Locale>
		<BaseEditor
			css={`wx-gantt-editor ${styleCss} ${css}`}
			items={editorItems}
			values={task}
			topBar={normalizedTopBar}
			bottomBar={normalizedBottomBar}
			{placement}
			{layout}
			{readonly}
			{autoSave}
			{focus}
			{activeBatch}
			onaction={handleAction}
			onsave={handleSave}
			onvalidation={handleValidation}
			onchange={handleChange}
			hotkeys={hotkeys
				? ({ ...defaultHotkeys, ...hotkeys } as TBaseProps["hotkeys"])
				: false}
		/>
	</Locale>
{/if}

<style>
	:global(.wx-sidearea .wx-gantt-editor) {
		width: 450px;
		&.wx-full-screen {
			width: 100%;
		}
	}

	:global(.wx-gantt-editor .wx-editor-toolbar) {
		margin-bottom: 4px;
		&:global(.wx-topbar) {
			margin-bottom: 4px;
		}
		& .wx-toolbar {
			padding-left: 0;
			padding-right: 0;
			gap: 16px;
		}
		& .wx-tb-body {
			gap: 8px;
		}
		& .wx-tb-element {
			padding-left: 0;
			padding-right: 0;
		}
		/* temp: svelte-toolbar 2.6.1 stretches every .wx-tb-element under a
		   column toolbar, which also hits the ones inside row groups */
		& :global(.wx-tb-group:not(.wx-column) > .wx-tb-body > .wx-tb-element) {
			width: auto;
		}
		& .wx-gantt-tabs {
			align-self: start;
		}
		& :global(.wx-gantt-tabs .wx-tabs) {
			gap: 16px;
		}

		& :global(.wx-gantt-tabs button) {
			padding-left: 0;
			padding-right: 0;
			min-width: 40px;
		}
		& :global(.wx-gantt-tabs .wx-active:after),
		& :global(.wx-gantt-tabs button:hover:after) {
			width: 100%;
			left: 0;
		}
	}
</style>
