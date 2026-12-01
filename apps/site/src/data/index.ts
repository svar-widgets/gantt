import type {
	IAssignment,
	ILink,
	IMarker,
	IResource,
	IScaleConfig,
	ITask,
} from "@svar-ui/svelte-gantt";

const dayStyle = (a: Date) => {
	const day = a.getDay() == 5 || a.getDay() == 6;
	return day ? "sday" : "";
};

const scales: IScaleConfig[] = [
	{ unit: "month", step: 1, format: "%F %Y" },
	{ unit: "day", step: 1, format: "%j", css: dayStyle },
];

const tasks: ITask[] = [
	{
		id: 1,
		start: new Date(2026, 3, 1),
		end: new Date(2026, 3, 16),
		text: "Project planning",
		progress: 32,
		parent: 0,
		type: "summary",
		open: true,
		details: "Outline the project's scope and resources.",
	},
	{
		id: 10,
		start: new Date(2026, 3, 1),
		end: new Date(2026, 3, 4),
		text: "Marketing analysis",
		progress: 52,
		parent: 1,
		type: "task",
		constraint: { type: "snet", date: new Date(2026, 3, 1) },
		details: "Analyze market trends and competitors.",
	},
	{
		id: 11,
		start: new Date(2026, 3, 6),
		end: new Date(2026, 3, 8),
		text: "Discussions",
		progress: 55,
		parent: 1,
		type: "task",
		details: "Team discussions on project strategies.",
	},
	{
		id: 110,
		start: new Date(2026, 3, 6),
		end: new Date(2026, 3, 9),
		text: "Initial design",
		progress: 60,
		parent: 11,
		type: "task",
		details: "Draft initial design concepts.",
	},
	{
		id: 111,
		start: new Date(2026, 3, 9),
		text: "Presentation",
		progress: 0,
		parent: 11,
		type: "milestone",
		details: "Present initial designs to stakeholders.",
	},
	{
		id: 112,
		start: new Date(2026, 3, 8),
		end: new Date(2026, 3, 11),
		text: "Prototyping",
		progress: 10,
		parent: 11,
		type: "task",
	},
	{
		id: 113,
		start: new Date(2026, 3, 10),
		end: new Date(2026, 3, 16),
		text: "User testing",
		progress: 0,
		parent: 11,
		type: "task",
	},

	{
		id: 12,
		start: new Date(2026, 3, 9),
		text: "Approval of strategy",
		progress: 100,
		parent: 1,
		type: "milestone",
	},

	{
		id: 2,
		start: new Date(2026, 3, 1),
		end: new Date(2026, 3, 15),
		text: "Project management",
		progress: 10,
		parent: 0,
		type: "summary",
		open: true,
	},
	{
		id: 20,
		start: new Date(2026, 3, 1),
		end: new Date(2026, 3, 7),
		text: "Resource planning",
		progress: 12,
		parent: 2,
		type: "task",
		segments: [
			{ text: "Stage 1", start: new Date(2026, 3, 1), duration: 2 },
			{ text: "Stage 2", start: new Date(2026, 3, 6), duration: 1 },
		],
	},
	{
		id: 21,
		start: new Date(2026, 3, 6),
		end: new Date(2026, 3, 8),
		text: "Getting approval",
		progress: 37,
		parent: 2,
		type: "task",
	},
	{
		id: 22,
		start: new Date(2026, 3, 8),
		end: new Date(2026, 3, 11),
		text: "Team introduction",
		progress: 0,
		parent: 2,
		type: "task",
	},
	{
		id: 23,
		start: new Date(2026, 3, 13),
		end: new Date(2026, 3, 15),
		text: "Resource management",
		progress: 10,
		parent: 2,
		type: "task",
		constraint: { type: "fnlt", date: new Date(2026, 3, 15) },
	},

	{
		id: 3,
		start: new Date(2026, 3, 3),
		end: new Date(2026, 4, 9),
		text: "Development",
		progress: 8,
		parent: 0,
		type: "summary",
		open: true,
	},
	{
		id: 30,
		start: new Date(2026, 3, 3),
		end: new Date(2026, 3, 9),
		text: "Prototyping",
		progress: 55,
		parent: 3,
		type: "task",
	},
	{
		id: 31,
		start: new Date(2026, 3, 9),
		end: new Date(2026, 3, 24),
		text: "Basic functionality",
		progress: 0,
		parent: 3,
		type: "task",
	},
	{
		id: 32,
		start: new Date(2026, 3, 24),
		end: new Date(2026, 4, 9),
		text: "Finalizing MVA",
		progress: 0,
		parent: 3,
		type: "task",
		constraint: { type: "fnlt", date: new Date(2026, 4, 15) },
	},

	{
		id: 4,
		start: new Date(2026, 3, 3),
		end: new Date(2026, 4, 20),
		text: "Testing",
		progress: 3,
		parent: 0,
		type: "summary",
		open: true,
	},
	{
		id: 40,
		start: new Date(2026, 3, 3),
		end: new Date(2026, 3, 7),
		text: "Testing prototype",
		progress: 3,
		parent: 4,
		type: "task",
	},
	{
		id: 41,
		start: new Date(2026, 3, 10),
		end: new Date(2026, 3, 25),
		text: "Testing basic features",
		progress: 7,
		parent: 4,
		type: "task",
	},
	{
		id: 42,
		start: new Date(2026, 3, 27),
		end: new Date(2026, 4, 12),
		text: "Testing MVA",
		progress: 0,
		parent: 4,
		type: "task",
	},
	{
		id: 43,
		start: new Date(2026, 4, 12),
		end: new Date(2026, 4, 20),
		text: "Beta testing",
		progress: 0,
		parent: 4,
		type: "task",
		constraint: { type: "snet", date: new Date(2026, 4, 12) },
		details:
			"Comprehensive testing of the beta version before the final release.",
	},

	{
		id: 5,
		start: new Date(2026, 4, 20),
		text: "Release 1.0.0",
		progress: 0,
		parent: 0,
		type: "milestone",
		constraint: { type: "snlt", date: new Date(2026, 4, 22) },
		details: "Official release of version 1.0.0 to the public.",
	},
];
const links: ILink[] = [
	{
		id: 1,
		source: 10,
		target: 11,
		type: "e2s",
	},
	{
		id: 3,
		source: 110,
		target: 111,
		type: "e2s",
	},
	{
		id: 4,
		source: 20,
		target: 21,
		type: "e2s",
	},
	{
		id: 5,
		source: 21,
		target: 22,
		type: "e2s",
	},
	{
		id: 6,
		source: 22,
		target: 23,
		type: "e2s",
	},
	{
		id: 7,
		source: 42,
		target: 5,
		type: "e2s",
	},
	{
		id: 8,
		source: 30,
		target: 40,
		type: "s2s",
	},
	{
		id: 9,
		source: 30,
		target: 31,
		type: "e2s",
	},
	{
		id: 10,
		source: 40,
		target: 41,
		type: "e2s",
	},
];

const resources: IResource[] = [
	{ id: "dev", name: "Development Team", open: true },
	{
		id: "r1",
		name: "Laura Turner",
		role: "Developer",
		color: "#4CAF50",
		parent: "dev",
	},
	{
		id: "r2",
		name: "Robert Williams",
		role: "Designer",
		color: "#2196F3",
		parent: "dev",
	},
	{ id: "qa", name: "QA Team", open: true },
	{
		id: "r3",
		name: "John Doe",
		role: "QA Engineer",
		color: "#FF9800",
		parent: "qa",
	},
	{
		id: "r4",
		name: "Mary Johnson",
		role: "QA Lead",
		color: "#9C27B0",
		parent: "qa",
	},
];

const assignments: IAssignment[] = [
	{ id: 1, task: 10, resource: "r1" },
	{ id: 2, task: 10, resource: "r2", units: 50 },
	{ id: 3, task: 11, resource: "r1" },
	{ id: 4, task: 110, resource: "r2" },
	{ id: 5, task: 112, resource: "r1" },
	{ id: 6, task: 20, resource: "r3" },
	{ id: 7, task: 21, resource: "r3" },
	{ id: 8, task: 22, resource: "r4" },
	{ id: 9, task: 30, resource: "r1" },
	{ id: 10, task: 30, resource: "r2" },
	{ id: 11, task: 31, resource: "r1" },
	{ id: 12, task: 32, resource: "r2" },
	{ id: 13, task: 40, resource: "r3" },
	{ id: 14, task: 41, resource: "r4" },
	{ id: 15, task: 42, resource: "r3" },
	{ id: 16, task: 43, resource: "r4" },
];

const markers: IMarker[] = [
	{
		start: new Date(2026, 3, 1),
		text: "Start",
	},
	{
		start: new Date(2026, 3, 9),
		text: "Getting approval",
		css: "myMiddleClass",
	},
	{
		start: new Date(2026, 4, 20),
		text: "End",
		css: "myEndClass",
	},
];

// planned dates differ from the current ones for a few tasks
const baselineShifts: Record<string, number> = {
	21: -2,
	31: -3,
	41: -2,
	42: -4,
};

function shiftDays(date: Date, days: number) {
	const d = new Date(date);
	d.setDate(d.getDate() + days);
	return d;
}

const PRO_TASK_FIELDS = ["constraint", "segments"] as const;

type TSiteData = {
	scales: IScaleConfig[];
	links: ILink[];
	tasks: ITask[];
	markers?: IMarker[];
	resources?: IResource[];
	assignments?: IAssignment[];
};

export function getData(pro: boolean): TSiteData {
	const data: TSiteData = {
		scales,
		links: links.map(l => ({ ...l })),
		tasks: tasks.map(t => {
			const task = { ...t };
			if (pro) {
				if (t.segments) task.segments = t.segments.map(s => ({ ...s }));
				if (t.constraint) task.constraint = { ...t.constraint };
				const shift = baselineShifts[t.id!] || 0;
				task.base_start = shiftDays(t.start!, shift);
				task.base_end = shiftDays(t.end || t.start!, shift);
			} else PRO_TASK_FIELDS.forEach(key => delete task[key]);
			return task;
		}),
	};

	if (pro)
		Object.assign(data, {
			markers,
			resources,
			assignments: assignments.map(a => ({ ...a })),
		});

	return data;
}
