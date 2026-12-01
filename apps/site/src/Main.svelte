<script lang="ts">
	import Component from "./components/Component.svelte";
	import { Toolbar } from "@svar-ui/svelte-gantt";
	import type { IApi } from "@svar-ui/svelte-gantt";

	type Props = {
		skin: string;
		pro: boolean;
	};

	let { skin, pro }: Props = $props();
	let api = $state<IApi>();
</script>

<div class="demo">
	<div class="toolbar">
		<Toolbar {api} />
	</div>
	<div class="bottom">
		{#key `${skin}-${pro}`}
			<Component bind:api {pro} />
		{/key}
	</div>
</div>

<style>
	.demo {
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: 2px 16px 16px 16px;
	}
	.bottom {
		flex: 1;
		height: 100%;
		overflow: hidden;
	}
	.toolbar {
		overflow: hidden;
	}
	.toolbar :global(.wx-toolbar) {
		padding: 6px 0;
		overflow: hidden;
	}
	.toolbar :global(.wx-toolbar div:first-child) {
		padding-left: 0;
	}
</style>
