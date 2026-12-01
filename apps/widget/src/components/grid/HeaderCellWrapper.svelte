<script lang="ts">
	import { getContext } from "svelte";
	import type { IHeaderCellProps } from "@svar-ui/svelte-grid";
	import type { IInnerApi, TCellComponent } from "../../types.js";

	type THeaderCell = IHeaderCellProps["cell"] & { _cell?: TCellComponent };

	type Props = {
		row: IHeaderCellProps["row"];
		column: IHeaderCellProps["column"];
		cell: THeaderCell;
		onaction: IHeaderCellProps["onaction"];
	};

	let { row, column, cell, onaction }: Props = $props();

	const api = getContext<IInnerApi>("gantt-store");
</script>

{#if cell._cell}
	<cell._cell {api} {row} {column} {cell} {onaction} />
{/if}
