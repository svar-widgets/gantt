<script lang="ts">
	import type { IColumn, IRow } from "@svar-ui/grid-store";
	import type { IOption } from "@svar-ui/gantt-store";

	type Props = {
		row?: IRow;
		column?: IColumn;
		data?: IOption<string>;
	};

	let { row, column, data }: Props = $props();

	const label = $derived.by(() => {
		if (data) return data.label;
		return (
			(column!.options as IOption<string>[]).find(
				op => op.id === row!.type
			)?.label || ""
		);
	});
</script>

<div class="wx-wrapper">
	<div class="wx-text">{label}</div>
	{#if row && column?.editor}
		<i class="wxi-angle-down"></i>
	{/if}
</div>

<style>
	.wx-wrapper {
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: space-between;
		flex-wrap: nowrap;
	}
	.wx-text {
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
</style>
