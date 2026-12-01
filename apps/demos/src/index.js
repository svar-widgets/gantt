import { mount } from "svelte";
import Demos from "./common/Index.svelte";

import {
	Willow as Gantt_Willow,
	WillowDark as Gantt_WillowDark,
} from "@svar-ui/svelte-gantt";
import {
	Willow as Filter_Willow,
	WillowDark as Filter_WillowDark,
} from "@svar-ui/svelte-filter";
import {
	Willow as Comments_Willow,
	WillowDark as Comments_WillowDark,
} from "@svar-ui/svelte-comments";
import { WillowIcon, WillowDarkIcon } from "./assets/icons/index";

mount(Demos, {
	target: document.querySelector("#wx_demo_area") || document.body,
	props: {
		publicName: "Gantt",
		productTag: "gantt",
		productLink: "gantt",
		skins: [
			{
				id: "willow",
				label: "Willow",
				components: [Gantt_Willow, Filter_Willow, Comments_Willow],
				icon: WillowIcon,
			},
			{
				id: "willow-dark",
				label: "Dark",
				components: [
					Gantt_WillowDark,
					Filter_WillowDark,
					Comments_WillowDark,
				],
				icon: WillowDarkIcon,
			},
		],
	},
});
