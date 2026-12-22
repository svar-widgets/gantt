// Daylight-saving days that skip midnight: the day starts at 01:00.
// Africa/Cairo: Fri 24 Apr 2026; America/Havana: Sun 8 Mar 2026
import {
	afterAll,
	afterEach,
	beforeAll,
	beforeEach,
	describe,
	expect,
	test,
	vi,
} from "vite-plus/test";
import { DataStore } from "../src/index";
import { resetScales } from "../src/scales";
import { cellWidth, getData, scaleHeight } from "./stubs/data";
import { writable } from "./stubs/writable";

// Dates must be built inside tests: the zone is set in beforeAll
function inZone(zone: string, fn: () => void) {
	describe(zone, () => {
		beforeAll(() => {
			vi.stubEnv("TZ", zone);
		});
		afterAll(() => {
			vi.unstubAllEnvs();
		});
		fn();
	});
}

const day = (y: number, m: number, d: number) => new Date(y, m - 1, d);

function cellsOf(start: Date, end: Date, unit: string) {
	const _scales = resetScales(
		start,
		end,
		unit as any,
		cellWidth,
		scaleHeight,
		0,
		[{ unit, step: 1, format: "%j" }] as any,
		1
	)!;
	return { cells: _scales.rows[0].cells, width: _scales.width };
}

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: true }));
afterEach(() => vi.useRealTimers());

function initStore(tasks: any[]) {
	const store = new DataStore(writable);
	store.init({
		...getData(),
		tasks,
		links: [],
		calendars: [],
		calendar: undefined,
		schedule: { auto: true },
		projectStart: day(2026, 4, 1),
		projectEnd: day(2026, 5, 31),
	} as any);
	vi.advanceTimersByTime(10);
	return store;
}

const task = (over: Record<string, unknown>) => ({
	id: 1,
	text: "A",
	type: "task",
	parent: 0,
	...over,
});

inZone("Africa/Cairo", () => {
	test("day cells after the change day start at midnight and keep one cell width", () => {
		const { cells, width } = cellsOf(day(2026, 4, 20), day(2026, 4, 30), "day");

		expect(cells.map(c => c.width)).toEqual(Array(10).fill(cellWidth));
		expect(cells.reduce((sum, c) => sum + c.width, 0)).toBe(width);
		expect(cells[5].date).toEqual(day(2026, 4, 25));
	});

	test("an end from a duration on the change day is the start of a day", () => {
		const store = initStore([task({ start: day(2026, 4, 24), duration: 2 })]);

		expect(store.getState().tasks.byId(1).end).toEqual(day(2026, 4, 26));
	});

	test("a task dragged off the change day lands on the start of a day", () => {
		const store = initStore([
			task({ start: day(2026, 4, 24), end: day(2026, 4, 27) }),
		]);
		const { start, end } = store.getState().tasks.byId(1);
		store.in.exec("update-task", { id: 1, diff: 1, task: { start, end } });
		vi.advanceTimersByTime(10);

		const moved = store.getState().tasks.byId(1);
		expect(moved.start).toEqual(day(2026, 4, 25));
		expect(moved.end).toEqual(day(2026, 4, 28));
		expect(moved.$w).toBe(3 * cellWidth);
	});
});

inZone("America/New_York", () => {
	test("a team load percent is measured on the day it belongs to", () => {
		const store = new DataStore(writable);
		store.init({
			...getData(),
			tasks: [task({ start: day(2026, 4, 6), end: day(2026, 4, 10) })],
			resources: [
				{ id: "dev", name: "Development Team" },
				{ id: "r1", name: "Alex", parent: "dev" },
				{ id: "r2", name: "Sophie", parent: "dev" },
			],
			assignments: [
				{ id: 1, task: 1, resource: "r1" },
				{ id: 2, task: 1, resource: "r2", units: 50 },
			],
			calendar: true,
		} as any);

		// Mon 6 Apr: 12 of the team's 16 hours
		expect(store.getState().resources!.byId("dev").$load["2026-04-06"]).toEqual(
			{ percent: 75, hours: 12 }
		);
	});
});

inZone("America/Havana", () => {
	test("week cells after a change day that starts a week keep one cell width", () => {
		const { cells, width } = cellsOf(day(2026, 3, 1), day(2026, 4, 5), "week");

		expect(cells.map(c => c.width)).toEqual(Array(5).fill(cellWidth));
		expect(cells.reduce((sum, c) => sum + c.width, 0)).toBe(width);
		expect(cells[2].date).toEqual(day(2026, 3, 15));
	});
});
