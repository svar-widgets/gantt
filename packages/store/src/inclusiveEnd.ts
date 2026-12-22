import { addDays } from "date-fns";
import type {
	ICalendar,
	IDataConfig,
	IGanttColumn,
	ITask,
	TCalendarGetter,
} from "./types";

// end-like fields and the start of the span each one closes
const inclusiveEndKeys: Record<string, keyof ITask | null> = {
	end: "start",
	base_end: "base_start",
	deadline: null,
};

// a milestone's own dates: 00:00 is the end of the day before, like a task's end
const milestoneKeys = ["start", "base_start"];
// all fields that can hold an end-like date, `start` only for a milestone
const endLikeKeys = [...Object.keys(inclusiveEndKeys), ...milestoneKeys];

const finishConstraints = ["fnlt", "fnet", "mfo"];

const isMilestone = (task: Partial<ITask>) => task.type === "milestone";

function isEndLike(task: Partial<ITask>, key: string): boolean {
	if (key in inclusiveEndKeys) return true;
	if (key === "constraint")
		return (
			isMilestone(task) ||
			finishConstraints.includes(task.constraint!.type)
		);
	return isMilestone(task) && milestoneKeys.includes(key);
}

// the last working day before an end-like date, never before the span start:
// Sat 00:00 and Mon 00:00 after a weekend are both shown as Fri
function getLastDay(date: Date, calendar?: ICalendar, start?: Date): Date {
	if (start && date <= start) return start;
	const day = calendar?.getPreviousWorkingDay(date) ?? addDays(date, -1);
	return start && day < start ? start : day;
}

function toShownDate(
	task: Partial<ITask>,
	key: string,
	date: Date,
	calendar?: ICalendar
): Date {
	if (!date || !isEndLike(task, key)) return date;
	const startKey = inclusiveEndKeys[key];
	return getLastDay(date, calendar, startKey && (task[startKey] as Date));
}

function toStoredDate(
	task: Partial<ITask>,
	key: string,
	date: Date,
	calendar?: ICalendar
): Date {
	if (!date || !isEndLike(task, key)) return date;
	const next = addDays(date, 1);
	// a milestone set to a day off closes the working day before it
	return isMilestone(task) && !(key in inclusiveEndKeys)
		? addDays(getLastDay(next, calendar), 1)
		: next;
}

export function toInclusiveTask(
	task: Partial<ITask>,
	calendar?: ICalendar
): Partial<ITask> {
	const values: Record<string, any> = { ...task };
	for (const key of endLikeKeys) {
		const date = task[key as keyof ITask] as Date;
		if (date) values[key] = toShownDate(task, key, date, calendar);
	}
	const { constraint } = task;
	if (constraint?.date)
		values.constraint = {
			...constraint,
			date: toShownDate(task, "constraint", constraint.date, calendar),
		};
	if (task.segments)
		values.segments = task.segments.map(s =>
			s.end ? { ...s, end: toShownDate(s, "end", s.end, calendar) } : s
		);
	return values;
}

// a task's start is shown as stored, so it is safe to take it from `stored` too
const storedKeys = [...endLikeKeys, "constraint", "segments"];

// `values` are toInclusiveTask(stored) with one field edited: only that field
// is converted back, other end-like dates keep their stored values
export function fromInclusiveTask(
	values: Partial<ITask>,
	key: string,
	stored: Partial<ITask>,
	calendar?: ICalendar
): Partial<ITask> {
	const task: Record<string, any> = { ...values };
	for (const k of storedKeys)
		if (k !== key && k in stored) task[k] = stored[k as keyof ITask];

	const value = task[key];
	if (!value) return task;
	if (key === "constraint") {
		if (value.date)
			task.constraint = {
				...value,
				date: toStoredDate(task, key, value.date, calendar),
			};
	} else if (endLikeKeys.includes(key))
		task[key] = toStoredDate(task, key, value, calendar);
	return task;
}

// app code receives stored dates: the getter feeds the default cell text,
// the inline editor and the filter, the setter takes the edited value back,
// while a template gets the stored field
export function setInclusiveEndColumn(
	column: IGanttColumn,
	stateGetter: () => Pick<IDataConfig, "inclusiveEnd">,
	calendarGetter?: TCalendarGetter
): IGanttColumn {
	const { id, template } = column;
	if (!endLikeKeys.includes(id) || column.getter || column.setter)
		return column;

	const col: IGanttColumn = {
		...column,
		getter: (row: ITask) => {
			const date = row[id as keyof ITask] as Date;
			return stateGetter().inclusiveEnd
				? toShownDate(row, id, date, calendarGetter?.(row))
				: date;
		},
		setter: (row: ITask, value: Date) => {
			(row as any)[id] = stateGetter().inclusiveEnd
				? toStoredDate(row, id, value, calendarGetter?.(row))
				: value;
		},
	};
	if (template && !column._template)
		col.template = (_v, row, c) =>
			template(row[id as keyof ITask] as any, row, c);
	return col;
}
