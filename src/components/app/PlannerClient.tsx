"use client";

import { useState } from "react";
import { Plus, Trash2, CheckCircle2, Circle } from "lucide-react";

interface PlanItem {
  id: string;
  title: string;
  scheduledDate: string;
  durationMins: number;
  taskType: string;
  status: string;
}

export function PlannerClient({ initialPlans }: { initialPlans: PlanItem[] }) {
  const [plans, setPlans] = useState<PlanItem[]>(initialPlans);
  const [title, setTitle] = useState("");
  const [scheduledDate, setScheduledDate] = useState("2026-12-15");
  const [durationMins, setDurationMins] = useState(45);
  const [taskType, setTaskType] = useState("LESSON");

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/planner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, scheduledDate, durationMins, taskType }),
    });
    const data = await res.json();
    if (res.ok && data.task) {
      setPlans((prev) => [...prev, data.task]);
      setTitle("");
    }
  }

  async function toggleStatus(item: PlanItem) {
    const next = item.status === "COMPLETED" ? "PENDING" : "COMPLETED";
    await fetch("/api/planner", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, status: next }),
    });
    setPlans((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, status: next } : p))
    );
  }

  async function deleteTask(id: string) {
    await fetch("/api/planner", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setPlans((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={addTask}
        className="grid gap-3 border border-[#D8D2C5] bg-white p-5 sm:grid-cols-12"
      >
        <input
          required
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add study goal (e.g., Revise Article 14 cases)"
          className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm sm:col-span-5"
        />
        <input
          type="date"
          value={scheduledDate}
          onChange={(e) => setScheduledDate(e.target.value)}
          className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm sm:col-span-3"
        />
        <select
          value={taskType}
          onChange={(e) => setTaskType(e.target.value)}
          className="border border-[#D8D2C5] bg-[#FAF9F6] px-3 py-2 text-sm sm:col-span-2"
        >
          <option value="LESSON">Lesson</option>
          <option value="REVISION">Revision</option>
          <option value="MOCK_TEST">Mock Test</option>
          <option value="MOOT_PREP">Moot Prep</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#132844] sm:col-span-2"
        >
          <Plus className="h-4 w-4" /> Add Goal
        </button>
      </form>

      <div className="space-y-2.5">
        {plans.length === 0 ? (
          <div className="border border-[#E2DFD7] bg-white p-6 text-sm text-[#6B7280]">
            No study tasks scheduled yet. Add your first study goal above.
          </div>
        ) : (
          plans.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between border border-[#E2DFD7] bg-white px-4 py-3"
            >
              <button
                type="button"
                onClick={() => toggleStatus(p)}
                className="flex items-center gap-3 text-left"
              >
                {p.status === "COMPLETED" ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                ) : (
                  <Circle className="h-5 w-5 text-[#9A7B4F]" />
                )}
                <div>
                  <p
                    className={`text-sm font-medium ${
                      p.status === "COMPLETED"
                        ? "line-through text-[#6B7280]"
                        : "text-[#0B192C]"
                    }`}
                  >
                    {p.title}
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    {p.scheduledDate} &bull; {p.durationMins} mins &bull; {p.taskType}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => deleteTask(p.id)}
                className="p-1.5 text-[#6B7280] hover:text-red-700"
                title="Remove task"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
