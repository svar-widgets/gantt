<script lang="ts">
	import type {
		Component as TComponent,
		ComponentProps,
		Snippet,
	} from "svelte";
	import {
		Globals,
		Willow,
		WillowDark,
		Locale,
		popupContainer,
		Button,
		Segmented,
		Switch,
	} from "@svar-ui/svelte-core";
	import Main from "./Main.svelte";
	import LogoIcon from "./icons/Logo.svelte";
	import WillowDarkIcon from "./icons/WillowDark.svelte";
	import WillowIcon from "./icons/Willow.svelte";

	type Props = {
		productLink: string;
		publicName: string;
	};

	let { productLink, publicName }: Props = $props();
	let skin = $state("willow");
	let pro = $state(true);
	let expanded = $state(false);
	let hostReady = $state(false);

	const isStandalone = $state(window.self === window.top);
	// svelte-ignore state_referenced_locally
	const DEMO_SECTION_URL = `https://svar.dev/svelte/${productLink}/`;

	const skins = [
		{
			id: "willow",
			label: "Willow",
			icon: WillowIcon,
		},
		{
			id: "willow-dark",
			label: "Dark",
			icon: WillowDarkIcon,
		},
	];

	type TSkin = (typeof skins)[number];
	const SkinSegmented = Segmented as unknown as TComponent<
		Omit<ComponentProps<typeof Segmented>, "options" | "children"> & {
			options: TSkin[];
			children: Snippet<[{ option: TSkin }]>;
		}
	>;

	function goBack() {
		window.location.href = DEMO_SECTION_URL;
	}

	function changeSkin({ value }: { value: string | number }) {
		skin = value as string;
	}

	function toggleExpand() {
		window.parent.postMessage(
			{ type: "svar-demo:expand", expanded: !expanded },
			"*"
		);
	}

	$effect(() => {
		if (isStandalone) return;
		const onMessage = (e: MessageEvent) => {
			if (e.source !== window.parent) return;
			const { type, expanded: value } = e.data || {};
			if (type === "svar-demo:host") hostReady = true;
			else if (type === "svar-demo:state") expanded = !!value;
		};
		window.addEventListener("message", onMessage);
		window.parent.postMessage({ type: "svar-demo:ready" }, "*");
		return () => window.removeEventListener("message", onMessage);
	});
</script>

<Willow />
<WillowDark />

<div class="wx-{skin}-theme content" use:popupContainer>
	<Locale>
		<Globals>
			<div class="header">
				<div class="header-content">
					{#if isStandalone}
						<div class="btn-box">
							<Button
								type="secondary"
								css="btn-back"
								icon="wxi-angle-left"
								onclick={goBack}
							>
								<div class="btn-back-content">
									<LogoIcon />
									<span>Go to {publicName} page</span>
								</div>
							</Button>
						</div>
					{/if}
					{#if isStandalone || expanded}
						<h1>SVAR Svelte {publicName} - Live Demo</h1>
					{/if}
					<div class="controls">
						<div class="pro-switch">
							<Switch id="pro-features" bind:value={pro} />
							<label for="pro-features">PRO features</label>
						</div>
						<SkinSegmented
							value={skin}
							options={skins}
							css="segmented-themes"
							onchange={changeSkin}
						>
							{#snippet children({ option })}
								{@const Icon = option.icon}
								<Icon />
								<span>{option.label}</span>
							{/snippet}
						</SkinSegmented>
						{#if hostReady}
							<Button
								type="secondary"
								css="btn-fullscreen"
								title={expanded ? "Collapse" : "Expand"}
								icon={expanded ? "wxi-collapse" : "wxi-expand"}
								onclick={toggleExpand}
							/>
						{/if}
					</div>
				</div>
			</div>
			<div class="main-content">
				<Main {skin} {pro} />
			</div>
		</Globals>
	</Locale>
</div>

<style>
	* {
		-webkit-tap-highlight-color: transparent;
	}
	.content {
		height: 100%;
		width: 100%;
		overflow: hidden;
		background: var(--wx-background);
		color: var(--wx-color-font);
	}

	.header :global(*) {
		font-family: Roboto, Arial, Helvetica, sans-serif;
	}

	.header-content {
		height: 56px;
		padding: 10px 16px;
		border-bottom: var(--wx-border);
		display: grid;
		grid-template-columns: 1fr minmax(0, auto) 1fr;
		align-items: center;
		gap: 16px;
	}

	.header-content h1 {
		grid-column: 2;
		font-size: 16px;
		font-weight: 500;
		line-height: 24px;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.btn-box {
		justify-self: start;
	}

	.controls {
		grid-column: 3;
		justify-self: end;
		display: flex;
		align-items: center;
		gap: 16px;
	}

	.pro-switch {
		display: flex;
		align-items: center;
		gap: 8px;
		white-space: nowrap;
		font-size: 14px;
		color: var(--wx-color-font);
	}

	.controls {
		:global(.segmented-themes) {
			height: 32px;
			padding: 2px;
			border-radius: 4px;
		}

		:global(.segmented-themes button) {
			font-size: 14px;
			font-weight: 400;
			line-height: 18px;
			color: var(--wx-color-font-alt);
			background-color: transparent;
			padding: 5px 12px;
			border: none;
		}

		:global(.segmented-themes button.wx-selected) {
			border-radius: 2px;
			font-weight: 500;
			color: var(--wx-color-font);
			box-shadow: 0px 0px 7px 0px rgba(66, 69, 76, 0.07);
			background: var(--wx-background);
		}

		:global(.segmented-themes button span) {
			margin-left: 4px;
		}
		:global(div.segmented-themes button svg) {
			height: 16px;
			width: 16px;
		}

		:global(button.btn-fullscreen) {
			width: 32px;
			height: 32px;
			padding: 0;
			border: var(--wx-border);
			color: var(--wx-color-font);

			&:hover,
			&:focus {
				background: var(--wx-background-alt);
			}
		}
	}

	.btn-box {
		:global(button.btn-back) {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 8px;
			padding: 6px;
			font-weight: 500;
			font-size: 14px;
			line-height: 18px;
			border: var(--wx-border);
			color: var(--wx-color-font);

			&:hover,
			&:focus {
				border: var(--wx-border);
				background: var(--wx-background-alt);
			}
		}

		:global(button.btn-back i) {
			opacity: 1;
		}

		:global(button.btn-back .btn-back-content) {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 4px;
		}
	}

	.wx-willow-dark-theme
		.controls
		:global(.segmented-themes button.wx-selected) {
		background: var(--wx-color-primary);
	}

	.main-content {
		height: calc(100% - 56px);
	}

	@media (max-width: 767px) {
		.btn-box :global(button.btn-back) {
			justify-content: center;
			width: 36px;
			height: 36px;
			padding: 0;
		}
		.btn-box :global(button.btn-back > .btn-back-content) {
			display: none;
		}
		.header-content h1 {
			display: none;
		}
		.controls :global(.segmented-themes button span) {
			display: none;
		}
	}
</style>
