import { describe, test, expect } from "vite-plus/test";
import { DataStore, normalizeLinks } from "../src/index";
import { getData } from "./stubs/data";
import { writable } from "./stubs/writable";
import type { ITask } from "../src/types";

// April 2026: Mon 6 … Fri 10, Sat 11, Sun 12, Mon 13
const apr = (n: number, h = 0) => new Date(2026, 3, n, h);

function getStore(
	tasks: Partial<ITask>[],
	config: Record<string, any> = {}
): DataStore {
	const store = new DataStore(writable);
	const { links, ...rest } = config;
	store.init({
		...getData(),
		calendar: "default",
		...rest,
		tasks: tasks.map(t => ({ text: `${t.id}`, type: "task", ...t })),
		links: normalizeLinks(links ?? []),
	} as any);
	return store;
}

const milestone = (start: Date, other: Partial<ITask> = {}) => ({
	id: 1,
	type: "milestone",
	start,
	...other,
});

// a milestone has no work: it can stand right after a working day, which is the
// end of that day, while a task has to start on a working one
describe("a milestone on days off", () => {
	const start = (store: DataStore, id: any = 1) => store.getTask(id).start;
	const update = (store: DataStore, task: Partial<ITask>, other = {}) =>
		store.in.exec("update-task", { id: 1, task, ...other });

	for (const auto of [false, true]) {
		describe(`schedule.auto: ${auto}`, () => {
			const config = { schedule: { auto } };

			test("stays at the end of Friday", async () => {
				const store = getStore([milestone(apr(8))], config);
				await update(store, { start: apr(11) });
				expect(start(store)).to.eql(apr(11));
			});

			test("moves from Sunday to Monday", async () => {
				const store = getStore([milestone(apr(8))], config);
				await update(store, { start: apr(12) });
				expect(start(store)).to.eql(apr(13));
			});

			test("a task still moves from Saturday to Monday", async () => {
				const store = getStore(
					[{ id: 1, start: apr(8), duration: 1 }],
					config
				);
				await update(store, { start: apr(11) });
				expect(start(store)).to.eql(apr(13));
			});
		});
	}

	test("stays at the end of Friday when dragged there", async () => {
		const right = getStore([milestone(apr(10))]);
		await update(right, { start: apr(10) }, { diff: 1 });
		expect(start(right)).to.eql(apr(11));

		const left = getStore([milestone(apr(13))]);
		await update(left, { start: apr(13) }, { diff: -2 });
		expect(start(left)).to.eql(apr(11));
	});

	test("goes back from Sunday to the end of Friday", async () => {
		const store = getStore([milestone(apr(13))]);
		await update(store, { start: apr(13) }, { diff: -1 });
		expect(start(store)).to.eql(apr(11));

		const task = getStore([{ id: 1, start: apr(13), duration: 1 }]);
		await update(task, { start: apr(13), end: apr(14) }, { diff: -1 });
		expect(start(task)).to.eql(apr(10));
	});

	test("a time on Saturday is not the end of Friday", async () => {
		const store = getStore([milestone(apr(8))], { durationUnit: "hour" });
		await update(store, { start: apr(11, 9) });
		expect(start(store).getDate()).to.eq(13);
	});

	test("a new one stays at the end of Friday", async () => {
		const store = getStore([milestone(apr(8))]);
		await store.in.exec("add-task", {
			task: { id: 2, text: "new", type: "milestone", start: apr(11) },
		});
		await store.in.exec("add-task", {
			task: { id: 3, text: "new", type: "task", start: apr(11) },
		});
		expect(start(store, 2)).to.eql(apr(11));
		expect(start(store, 3)).to.eql(apr(13));
	});

	test("stays at the end of Friday when its calendar changes", async () => {
		const store = getStore([milestone(apr(11))], {
			calendars: [
				{
					id: "short",
					weekHours: { monday: 0, saturday: 0, sunday: 0 },
				},
			],
		});
		await update(store, { calendar: "short" });
		expect(start(store)).to.eql(apr(11));
	});

	test("goes to Monday when it becomes a task", async () => {
		const store = getStore([milestone(apr(11))]);
		await update(store, { type: "task" });
		expect(start(store)).to.eql(apr(13));
		expect(store.getTask(1).end).to.eql(apr(14));
	});

	test("its constraint stays on the same day", async () => {
		const store = getStore(
			[milestone(apr(8), { constraint: { type: "mso", date: apr(8) } })],
			{
				schedule: { auto: true },
			}
		);
		await update(store, { start: apr(11) });
		expect(start(store)).to.eql(apr(11));
		expect(store.getTask(1).constraint.date).to.eql(apr(11));

		await update(store, { constraint: { type: "snet", date: apr(18) } });
		expect(store.getTask(1).constraint.date).to.eql(apr(18));
		expect(start(store)).to.eql(apr(18));
	});

	describe("a summary starting with a milestone", () => {
		const getSummary = (day: number, taskDay = day, config = {}) =>
			getStore(
				[
					{ id: 10, type: "summary", start: apr(day) },
					milestone(apr(day), { parent: 10 }),
					{ id: 2, parent: 10, start: apr(taskDay), duration: 2 },
				],
				config
			);
		const drag = async (store: DataStore, diff: number) => {
			const { start, end } = store.getTask(10);
			await store.in.exec("update-task", {
				id: 10,
				diff,
				task: { start, end },
			});
			return [
				startDay(store, 10),
				startDay(store, 1),
				startDay(store, 2),
			];
		};
		const startDay = (store: DataStore, id: number) =>
			store.getTask(id).start.getDate();

		for (const auto of [false, true]) {
			// from, the task's day, drag, then the summary and milestone, the task
			test.each([
				["Fri to Sat", 10, 10, 1, 11, 13],
				["Fri to Sun", 10, 10, 2, 13, 13],
				["Fri to Mon", 10, 10, 3, 13, 13],
				["Sat to Sun", 11, 13, 1, 13, 13],
				["Sat to Mon", 11, 13, 2, 13, 13],
				["Sat to Tue", 11, 13, 3, 14, 14],
				["Sat to Fri", 11, 13, -1, 10, 10],
				["Mon to Sat", 13, 13, -2, 11, 13],
				["Mon to Sun", 13, 13, -1, 11, 13],
			])(
				`%s, schedule.auto: ${auto}`,
				async (_n, from, task, diff, m, t) => {
					const store = getSummary(from, task, {
						schedule: { auto },
					});
					expect(await drag(store, diff)).to.eql([m, m, t]);
				}
			);
		}

		test("lands where it is dropped when the milestone is nested", async () => {
			const store = getStore([
				{ id: 10, type: "summary", start: apr(10) },
				{ id: 11, type: "summary", parent: 10, start: apr(10) },
				milestone(apr(10), { parent: 11 }),
				{ id: 2, parent: 11, start: apr(10), duration: 2 },
			]);
			expect(await drag(store, 1)).to.eql([11, 11, 13]);
			expect(startDay(store, 11)).to.eq(11);
		});

		test("one starting with a task still goes to Monday", async () => {
			const store = getStore([
				{ id: 10, type: "summary", start: apr(9) },
				{ id: 2, parent: 10, start: apr(9), duration: 1 },
				milestone(apr(10), { parent: 10 }),
			]);
			expect(await drag(store, 2)).to.eql([13, 14, 13]);
		});
	});

	test("stays when its summary gets a new end only", async () => {
		const store = getStore([
			{ id: 10, type: "summary", start: apr(6) },
			{ id: 2, parent: 10, start: apr(6), duration: 5 },
			milestone(apr(13), { parent: 10 }),
		]);
		await store.in.exec("update-task", {
			id: 10,
			task: { start: store.getTask(10).start, end: apr(20) },
		});
		expect(start(store)).to.eql(apr(13));
	});

	test("goes to Monday when it becomes a summary", async () => {
		const store = getStore([milestone(apr(11))]);
		await update(store, { type: "summary" });
		expect(start(store)).to.eql(apr(13));
	});

	describe("in a moved summary", () => {
		// the task and the milestone after it, both ending a day
		const move = async (from: number, to: number) => {
			const store = getStore([
				{ id: 10, type: "summary", start: apr(from) },
				{ id: 2, parent: 10, start: apr(from), duration: 1 },
				milestone(apr(from + 1), { parent: 10 }),
			]);
			const { start: s, end } = store.getTask(10);
			const diff = (to - from) * 86400000;
			await store.in.exec("update-task", {
				id: 10,
				task: {
					start: new Date(s.valueOf() + diff),
					end: new Date(end.valueOf() + diff),
				},
			});
			return store;
		};

		test.each([
			// Thu → Fri: both end on Fri
			[9, 10, 11],
			// Fri → Mon: from the end of Fri to the end of Mon
			[10, 13, 14],
			// Fri → Thu
			[10, 9, 10],
			// Mon → Fri: back over the weekend
			[13, 10, 11],
		])("Apr %i → Apr %i", async (from, to, expected) => {
			const store = await move(from, to);
			expect(store.getTask(2).end).to.eql(apr(expected));
			expect(start(store)).to.eql(apr(expected));
		});
	});
});
