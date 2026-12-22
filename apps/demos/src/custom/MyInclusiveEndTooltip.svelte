<script lang="ts">
	import { addDays, format } from "date-fns";
	import type { IApi, ITask } from "@svar-ui/svelte-gantt";

	type Props = {
		api: IApi;
		data: { [key: string]: any };
	};

	let { api, data }: Props = $props();

	const mask = "dd-MM-yyyy";

	// custom content gets stored dates: a task's end and a milestone's start
	// are the 00:00 after the last working day, convert them here
	const shownEnd = (date: Date, task: ITask) =>
		api.getState().inclusiveEnd
			? (api.getTaskCalendar(task)?.getPreviousWorkingDay(date) ??
				addDays(date, -1))
			: date;
</script>

{#snippet row(label: string, value: string | undefined)}
	<div class="wx-row">
		<span class="wx-label">{label}:</span>
		<span class="wx-value">{value}</span>
	</div>
{/snippet}

{#if data?.text}
	<div class="data">
		<div class="wx-row">{data.text}</div>
	</div>
{:else if data?.task}
	{@const task = data.task}
	<div class="data">
		{@render row("Name", task.text)}
		{#if task.start}
			{@const start =
				task.type === "milestone"
					? shownEnd(task.start, task)
					: task.start}
			{@render row("Start date", format(start, mask))}
		{/if}
		{#if task.end}
			{@render row("End date", format(shownEnd(task.end, task), mask))}
		{/if}
	</div>
{/if}

<style>
	.data {
		white-space: nowrap;
		background-color: var(--wx-tooltip-background);
		padding: 6px 10px;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.wx-row {
		display: flex;
		align-items: baseline;
		gap: 6px;
		font-family: var(--wx-font-family);
		font-size: 13px;
		color: var(--wx-color-primary-font);
	}

	.wx-label {
		font-weight: normal;
	}

	.wx-value {
		font-weight: 600;
	}
</style>
