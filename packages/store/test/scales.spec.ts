import { describe, test, expect } from "vite-plus/test";
import { calcScales, resetScales, calcScaleCellDate } from "../src/scales";
import { getData, scaleHeight, cellWidth } from "./stubs/data";
import { GanttScaleData } from "../src/types";
import GanttDataTree from "../src/GanttDataTree";

describe("scales", () => {
	test("calculate scales", () => {
		const { tasks } = getData();

		const _scales = calcScales(
			new Date(2024, 3, 1),
			new Date(2024, 3, 10),
			false,
			"day",
			new GanttDataTree(tasks)
		);

		expect(_scales._start).to.deep.eq(new Date(2024, 3, 1));
		expect(_scales._end).to.deep.eq(new Date(2024, 3, 10));
	});

	test("recalculate scales", () => {
		const { scales } = getData();

		const _scales = resetScales(
			new Date(2024, 3, 1),
			new Date(2024, 3, 10),
			"day",
			cellWidth,
			scaleHeight,
			1,
			scales,
			1
		) as GanttScaleData;

		expect(_scales.start).to.deep.eq(new Date(2024, 3, 1));
		expect(_scales.end).to.deep.eq(new Date(2024, 3, 10));
		expect(_scales.width).to.eq(900);
		expect(_scales.height).to.eq(60);
		expect(_scales.lengthUnitWidth).to.eq(100);
		expect(_scales.lengthUnit).to.eq("day");
		expect(_scales.minUnit).to.eq("day");
	});

	test("month cell ends inside the week that contains the month boundary", () => {
		const widths = [50, 100, 300];

		widths.forEach(weekWidth => {
			const _scales = resetScales(
				new Date(2026, 2, 23),
				new Date(2026, 4, 11),
				"day",
				weekWidth,
				scaleHeight,
				1,
				[
					{ unit: "month", step: 1, format: "%F %Y" },
					{ unit: "week", step: 1, format: "%W" },
				],
				1
			) as GanttScaleData;

			const months = _scales.rows[0].cells;
			const weeks = _scales.rows[1].cells;
			const sum = (cells: { width: number }[]) =>
				cells.reduce((total, cell) => total + cell.width, 0);

			expect(sum(months)).to.eq(sum(weeks));
			expect(sum(weeks)).to.eq(_scales.width);
			weeks.forEach(cell => expect(cell.width).to.eq(weekWidth));

			const march = months.find(cell => cell.date.getMonth() === 2)!;
			const week14 = weeks.find(
				cell =>
					cell.date.getMonth() === 2 && cell.date.getDate() === 30
			)!;
			let marchRight = 0;
			for (const cell of months) {
				marchRight += cell.width;
				if (cell === march) break;
			}
			let week14Left = 0;
			for (const cell of weeks) {
				if (cell === week14) break;
				week14Left += cell.width;
			}

			// Mar 23–Apr 1 is 9 days: one week plus 2 days of week 14.
			const intoWeek = Math.round((2 / 7) * weekWidth);
			expect(marchRight - week14Left).to.eq(intoWeek);
			expect(marchRight).to.eq(
				Math.round(
					_scales.diff(new Date(2026, 3, 1), _scales.start, "day") *
						weekWidth
				)
			);
			expect(marchRight).to.be.below(week14Left + week14.width);
		});
	});

	test("month boundary shifts by one day when the week starts on Sunday", () => {
		const weekWidth = 70;
		const scales = [
			{ unit: "month" as const, step: 1, format: "%F %Y" },
			{ unit: "week" as const, step: 1, format: "%W" },
		];
		const end = new Date(2026, 4, 11);

		const monday = resetScales(
			new Date(2026, 2, 23),
			end,
			"day",
			weekWidth,
			scaleHeight,
			1,
			scales,
			1
		) as GanttScaleData;
		const sunday = resetScales(
			new Date(2026, 2, 23),
			end,
			"day",
			weekWidth,
			scaleHeight,
			0,
			scales,
			1
		) as GanttScaleData;

		const intoWeek = (data: GanttScaleData, weekStartDay: number) => {
			const months = data.rows[0].cells;
			const weeks = data.rows[1].cells;
			const march = months.find(cell => cell.date.getMonth() === 2)!;
			const week = weeks.find(
				cell =>
					cell.date.getMonth() === 2 &&
					cell.date.getDate() === weekStartDay
			)!;
			let marchRight = 0;
			for (const cell of months) {
				marchRight += cell.width;
				if (cell === march) break;
			}
			let weekLeft = 0;
			for (const cell of weeks) {
				if (cell === week) break;
				weekLeft += cell.width;
			}
			return marchRight - weekLeft;
		};

		// Monday week 14 starts Mar 30: Mar 30–31, then Apr 1, so 2/7.
		// Sunday week starts Mar 29: Mar 29–31, then Apr 1, so 3/7.
		expect(sunday.start).to.deep.eq(new Date(2026, 2, 22));
		expect(intoWeek(monday, 30)).to.eq(20);
		expect(intoWeek(sunday, 29)).to.eq(30);
	});
});

describe("calcScaleCellDate", () => {
	test("calcScaleCellDate works with days inside days cells", () => {
		const start = new Date(2026, 3, 2);
		const { scales } = getData();
		const _scales = resetScales(
			start,
			new Date(2026, 3, 20),
			"day",
			cellWidth,
			scaleHeight,
			1,
			scales,
			1
		) as GanttScaleData;

		const state = {
			_scales,
			_start: start,
			_weekStart: 1 as const,
			cellWidth,
			durationUnit: "day" as const,
		};

		expect(calcScaleCellDate(0, state)).to.deep.eq(start);
		expect(calcScaleCellDate(100, state)).to.deep.eq(new Date(2026, 3, 3));
		expect(calcScaleCellDate(200, state)).to.deep.eq(new Date(2026, 3, 4));
		expect(calcScaleCellDate(700, state)).to.deep.eq(new Date(2026, 3, 9));
	});

	test("calcScaleCellDate works with days inside week cells", () => {
		const start = new Date(2026, 3, 6);
		const _scales = resetScales(
			start,
			new Date(2026, 3, 27),
			"day",
			cellWidth,
			scaleHeight,
			1,
			[
				{ unit: "month", step: 1, format: "%F %Y" },
				{ unit: "week", step: 1, format: "%W" },
			],
			1
		) as GanttScaleData;
		const state = {
			_scales,
			_start: start,
			_weekStart: 1 as const,
			cellWidth,
			durationUnit: "day" as const,
		};

		expect(calcScaleCellDate(0, state)).to.deep.eq(start);
		expect(calcScaleCellDate(40, state)).to.deep.eq(new Date(2026, 3, 9));
		expect(calcScaleCellDate(50, state)).to.deep.eq(new Date(2026, 3, 10));
		expect(calcScaleCellDate(100, state)).to.deep.eq(new Date(2026, 3, 13));
		expect(calcScaleCellDate(150, state)).to.deep.eq(new Date(2026, 3, 17));
	});

	test("calcScaleCellDate works with days inside month cells", () => {
		const start = new Date(2026, 3, 1);
		const monthCellWidth = 300;
		const _scales = resetScales(
			start,
			new Date(2026, 5, 1),
			"day",
			monthCellWidth,
			scaleHeight,
			1,
			[{ unit: "month", step: 1, format: "%F %Y" }],
			1
		) as GanttScaleData;
		const state = {
			_scales,
			_start: start,
			_weekStart: 1 as const,
			cellWidth: monthCellWidth,
			durationUnit: "day" as const,
		};

		expect(calcScaleCellDate(0, state)).to.deep.eq(start);
		expect(calcScaleCellDate(140, state)).to.deep.eq(new Date(2026, 3, 15));
		expect(calcScaleCellDate(290, state)).to.deep.eq(new Date(2026, 3, 30));
		expect(calcScaleCellDate(300, state)).to.deep.eq(new Date(2026, 4, 1));
	});

	test("calcScaleCellDate snaps to duration unit when scale unit is smaller", () => {
		const start = new Date(2026, 3, 2);
		const _scales = resetScales(
			start,
			new Date(2026, 3, 20),
			"hour",
			cellWidth,
			scaleHeight,
			1,
			[
				{ unit: "day", step: 1, format: "%j" },
				{ unit: "hour", step: 1, format: "%H" },
			],
			1
		) as GanttScaleData;

		const state = {
			_scales,
			_start: start,
			_weekStart: 1 as const,
			cellWidth,
			durationUnit: "day" as const,
		};

		expect(calcScaleCellDate(0, state)).to.deep.eq(start);
		expect(calcScaleCellDate(cellWidth * 7, state)).to.deep.eq(start);
		expect(calcScaleCellDate(cellWidth * 13, state)).to.deep.eq(start);
		expect(calcScaleCellDate(cellWidth * (24 * 3 + 5), state)).to.deep.eq(
			new Date(2026, 3, 5)
		);
	});

	test("calcScaleCellDate works with hour cells", () => {
		const start = new Date(2026, 3, 2);
		const _scales = resetScales(
			start,
			new Date(2026, 3, 3),
			"hour",
			cellWidth,
			scaleHeight,
			1,
			[
				{ unit: "day", step: 1, format: "%j" },
				{ unit: "hour", step: 1, format: "%H" },
			],
			1
		) as GanttScaleData;
		const state = {
			_scales,
			_start: start,
			_weekStart: 1 as const,
			cellWidth,
			durationUnit: "hour" as const,
		};

		expect(calcScaleCellDate(0, state)).to.deep.eq(start);
		expect(calcScaleCellDate(49, state)).to.deep.eq(start);
		expect(calcScaleCellDate(51, state)).to.deep.eq(
			new Date(2026, 3, 2, 1)
		);
		expect(calcScaleCellDate(150, state)).to.deep.eq(
			new Date(2026, 3, 2, 2)
		);
	});
});
