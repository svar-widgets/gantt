<script lang="ts">
	import { getContext } from "svelte";
	import type { ICellProps } from "@svar-ui/svelte-grid";
	import type { IInnerApi, TCellComponent } from "../../types.js";

	type TColumn = ICellProps["column"] & { _cell?: TCellComponent };

	type Props = {
		row: ICellProps["row"];
		column: TColumn;
		onaction: ICellProps["onaction"];
	};

	let { row, column, onaction }: Props = $props();

	const api = getContext<IInnerApi>("gantt-store");
</script>

{#if column._cell}
	<column._cell {row} {column} {onaction} {api} />
{/if}
