<script lang="ts">
	import {
		Gantt,
		ContextMenu,
		Tooltip,
		Editor,
		ConflictReport,
		getDefaultColumns,
	} from "@svar-ui/svelte-gantt";
	import { untrack, type ComponentProps } from "svelte";
	import { getData } from "../data/index";
	import TooltipContent from "./TooltipContent.svelte";
	import type { IApi } from "@svar-ui/svelte-gantt";

	type Props = {
		api?: IApi;
		pro: boolean;
	};

	let { api = $bindable(), pro }: Props = $props();

	// the parent remounts this component when `pro` changes
	const isPro = untrack(() => pro);
	const data = getData(isPro);

	const editors: Record<string, string> = {
		text: "text",
		start: "datepicker",
		end: "datepicker",
		duration: "text",
		resources: "multiselect",
	};
	const columns = getDefaultColumns({ resources: isPro }).map(c =>
		c.id && editors[c.id] ? { ...c, editor: editors[c.id] } : c
	);

	const proConfig: Partial<ComponentProps<typeof Gantt>> = isPro
		? {
				calendar: true,
				schedule: { auto: true },
				criticalPath: { type: "flexible" },
				summary: { autoProgress: true },
				splitTasks: true,
				baselines: true,
				undo: true,
				markers: data.markers,
				resources: data.resources,
				assignments: data.assignments,
				cellHeight: 44,
			}
		: {};
</script>

<div class="box">
	<Tooltip {api} content={TooltipContent}>
		<div class="gantt">
			<ContextMenu {api}>
				<Gantt
					bind:this={api}
					{...proConfig}
					{columns}
					zoom
					cellWidth={80}
					scales={data.scales}
					tasks={data.tasks}
					links={data.links}
				/>
			</ContextMenu>
		</div>
		{#if isPro}
			<ConflictReport {api} />
		{/if}
	</Tooltip>
	<Editor {api} />
</div>

<style>
	.box {
		width: 100%;
		height: 100%;
		border: var(--wx-gantt-border);
		display: flex;
		overflow: hidden;
	}

	.box :global(.wx-tooltip-area) {
		display: flex;
		flex: 1;
		min-width: 0;
		min-height: 0;
	}

	.gantt {
		position: relative;
		flex: 1;
		min-width: 0;
		height: 100%;
		overflow: hidden;
	}

	:global(.wx-willow-theme .myMiddleClass),
	:global(.wx-willow-dark-theme .myMiddleClass) {
		background-color: rgba(255, 84, 84, 0.77);
	}
	:global(.wx-willow-theme .myEndClass),
	:global(.wx-willow-dark-theme .myEndClass) {
		background-color: rgba(54, 206, 124, 0.77);
	}
</style>
