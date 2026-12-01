
import { useEffect, useState } from "react";
import api from "./api/client";

import ExerciseLibrary from "./pages/ExerciseLibrary";
import WorkoutLogger from "./pages/WorkoutLogger";
import WorkoutBuilder from "./pages/WorkoutBuilder";
import ExerciseIntelligence from "./pages/ExerciseIntelligence";
import KnowledgeLibrary from "./pages/KnowledgeLibrary";

import {
  LayoutDashboard,
  Dumbbell,
  ClipboardList,
  Brain,
  BookOpen,
  Settings,
  Search,
  Bell,
  Plus,
  ArrowUpRight,
  Activity,
  Target,
  Flame,
  ChevronRight,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

import "./App.css";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Exercise Library", icon: Dumbbell },
  { name: "Workout Builder", icon: ClipboardList },
  { name: "Exercise Intelligence", icon: Brain },
  { name: "Knowledge Library", icon: BookOpen },
  { name: "Workout Logger", icon: Activity },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [dashboardData, setDashboardData] = useState({
    workouts: [],
    exercises: [],
    feedback: [],
    performance: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [workoutRes, exerciseRes] = await Promise.all([
          api.get("/workouts/"),
          api.get("/exercises/"),
        ]);

        const workouts = workoutRes.data;
        const exercises = exerciseRes.data;

        const workoutExercises = workouts.flatMap((workout) =>
          (workout.exercises || []).map((item) => ({
            ...item,
            workoutDate: workout.date,
            muscleGroup: workout.muscle_group,
          }))
        );

        const logs = await Promise.all(
          workoutExercises.map(async (item) => {
            const [feedbackResult, performanceResult] =
              await Promise.allSettled([
                api.get(
                  `/workout-exercises/${item.id}/feedback`
                ),
                api.get(
                  `/workout-exercises/${item.id}/performance`
                ),
              ]);

            return {
              exerciseId: item.exercise_id,
              feedback:
                feedbackResult.status === "fulfilled"
                  ? feedbackResult.value.data
                  : null,
              performance:
                performanceResult.status === "fulfilled"
                  ? performanceResult.value.data
                  : [],
            };
          })
        );

        setDashboardData({
          workouts,
          exercises,
          feedback: logs
            .filter((log) => log.feedback)
            .map((log) => log.feedback),
          performance: logs.flatMap((log) => log.performance),
          loading: false,
          error: null,
        });
      } catch (error) {
        console.error("Dashboard loading failed:", error);

        setDashboardData((previous) => ({
          ...previous,
          loading: false,
          error: "Unable to load dashboard data.",
        }));
      }
    };

    loadDashboard();
  }, []);

  // Calculate dashboard statistics from backend data.
  const { workouts, exercises, feedback, performance, loading, error } =
    dashboardData;

  const uniqueExerciseIds = new Set(
    workouts.flatMap((workout) =>
      (workout.exercises || []).map((item) => item.exercise_id)
    )
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));

    const dateKey = date.toISOString().slice(0, 10);

    return {
      date: dateKey,
      day: date.toLocaleDateString("en-US", { weekday: "short" }),
      value: workouts.filter(
        (workout) => workout.date === dateKey
      ).length,
    };
  });

  const weeklyWorkoutCount = lastSevenDays.reduce(
    (total, day) => total + day.value,
    0
  );

  const averageEffectiveness =
    feedback.length > 0
      ? (
          feedback.reduce(
            (total, item) => total + item.effectiveness,
            0
          ) / feedback.length
        ).toFixed(1)
      : null;

  const totalVolume = performance.reduce(
    (total, set) => total + set.weight * set.reps,
    0
  );

  const exerciseMap = Object.fromEntries(
    exercises.map((exercise) => [exercise.id, exercise.name])
  );

  const recentWorkouts = [...workouts]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Activity size={23} />
          </div>
          <div>
            <h2>No Cap Fitness</h2>
            <span>PERSONAL EXERCISE INTELLIGENCE</span>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {navigation.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${
                activePage === name ? "active" : ""
              }`}
              onClick={() => setActivePage(name)}
            >
              <Icon size={19} />
              <span>{name}</span>
              {activePage === name && (
                <span className="active-indicator" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="nav-label">PREFERENCES</div>

          <button className="nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">V</div>
            <div>
              <strong>My Workspace</strong>
              <span>Personal account</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <ChevronRight size={15} />
            <strong>{activePage}</strong>
          </div>

          <div className="top-actions">
            <button className="icon-button">
              <Search size={19} />
            </button>
            <button className="icon-button">
              <Bell size={19} />
            </button>
            <div className="top-avatar">V</div>
          </div>
        </header>

        {activePage === "Dashboard" ? (
          <div className="page-content">
            <section className="welcome-section">
              <div>
                <div className="eyebrow">
                  YOUR TRAINING WORKSPACE
                </div>
                <h1>Dashboard</h1>
                <p>
                  Understand your training. Make better exercise decisions.
                </p>
              </div>

              <button
                className="primary-button"
                onClick={() => setActivePage("Workout Builder")}
              >
                <Plus size={18} /> Create Workout
              </button>
            </section>

            {loading ? (
              <div className="panel">
                Loading your training data...
              </div>
            ) : error ? (
              <div className="panel">
                <p>{error}</p>
              </div>
            ) : (
              <>
                <section className="stats-grid">
                  <StatCard
                    icon={Dumbbell}
                    label="Total Workouts"
                    value={workouts.length}
                    note="Saved workout sessions"
                  />

                  <StatCard
                    icon={Target}
                    label="Exercises Tracked"
                    value={uniqueExerciseIds.size}
                    note="Unique exercises in your history"
                  />

                  <StatCard
                    icon={Flame}
                    label="Training Consistency"
                    value={`${weeklyWorkoutCount} sessions`}
                    note="Workouts in the last 7 days"
                  />

                  <StatCard
                    icon={Brain}
                    label="Personal Insights"
                    value={feedback.length}
                    note="Recorded exercise feedback entries"
                  />
                </section>

                <section className="dashboard-grid">
                  <div className="panel activity-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Training Activity</h3>
                        <p>Your weekly training overview</p>
                      </div>
                      <span className="period-label">
                        LAST 7 DAYS
                      </span>
                    </div>

                    <div className="chart-container">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={lastSevenDays}>
                          <defs>
                            <linearGradient
                              id="activityFill"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#9b83ff"
                                stopOpacity={0.3}
                              />
                              <stop
                                offset="100%"
                                stopColor="#9b83ff"
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>

                          <CartesianGrid
                            stroke="#292936"
                            vertical={false}
                          />

                          <XAxis
                            dataKey="day"
                            stroke="#777789"
                            tickLine={false}
                            axisLine={false}
                          />

                          <YAxis
                            allowDecimals={false}
                            stroke="#777789"
                            tickLine={false}
                            axisLine={false}
                          />

                          <Tooltip
                            contentStyle={{
                              background: "#1b1b27",
                              border: "1px solid #343344",
                              borderRadius: "10px",
                            }}
                          />

                          <Area
                            type="monotone"
                            dataKey="value"
                            name="Workouts"
                            stroke="#a18aff"
                            strokeWidth={3}
                            fill="url(#activityFill)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="panel intelligence-panel">
                    <div className="panel-heading">
                      <div>
                        <h3>Exercise Intelligence</h3>
                        <p>Your personal training signals</p>
                      </div>
                      <Brain size={21} className="purple-icon" />
                    </div>

                    <div className="insight-card">
                      <span className="insight-tag">
                        TRAINING FEEDBACK
                      </span>

                      <h4>
                        {averageEffectiveness !== null
                          ? "Average Effectiveness"
                          : "No feedback recorded yet"}
                      </h4>

                      <div className="score-row">
                        <strong>
                          {averageEffectiveness !== null
                            ? `${averageEffectiveness}/5`
                            : "--"}
                        </strong>
                        <span className="score-status">
                          {feedback.length} entries
                        </span>
                      </div>

                      <div className="score-track">
                        <div
                          className="score-progress"
                          style={{
                            width: `${
                              averageEffectiveness !== null
                                ? (Number(averageEffectiveness) / 5) * 100
                                : 0
                            }%`,
                          }}
                        />
                      </div>

                      <p>
                        {averageEffectiveness !== null
                          ? "Calculated from your recorded exercise feedback."
                          : "Log exercise feedback to build your personal insights."}
                      </p>
                    </div>

                    <div className="insight-card">
                      <span className="insight-tag">
                        RECORDED PERFORMANCE
                      </span>
                      <h4>Total Training Volume</h4>
                      <div className="score-row">
                        <strong>
                          {totalVolume.toLocaleString()} kg
                        </strong>
                      </div>
                      <p>
                        Calculated from recorded weight and repetitions.
                      </p>
                    </div>

                    <button
                      className="text-button"
                      onClick={() =>
                        setActivePage("Exercise Intelligence")
                      }
                    >
                      Explore exercise insights{" "}
                      <ArrowUpRight size={16} />
                    </button>
                  </div>
                </section>

                <section className="panel recent-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Recent Workouts</h3>
                      <p>Your latest training sessions</p>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => setActivePage("Workout Builder")}
                    >
                      View all <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="workout-list">
                    {recentWorkouts.length > 0 ? (
                      recentWorkouts.map((workout) => {
                        const workoutExerciseList =
                          workout.exercises || [];

                        const exerciseNames =
                          workoutExerciseList.map(
                            (item) =>
                              exerciseMap[item.exercise_id] ||
                              `Exercise #${item.exercise_id}`
                          );

                        const plannedSets =
                          workoutExerciseList.reduce(
                            (total, item) =>
                              total + (item.planned_sets || 0),
                            0
                          );

                        return (
                          <div
                            className="workout-row"
                            key={workout.id}
                          >
                            <div className="workout-icon">
                              <Dumbbell size={19} />
                            </div>

                            <div className="workout-name">
                              <strong>
                                {workout.muscle_group || "Workout"}
                              </strong>
                              <span>
                                {new Date(
                                  `${workout.date}T00:00:00`
                                ).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </span>
                            </div>

                            <div className="workout-meta">
                              <span>
                                <Activity size={14} />
                                {workoutExerciseList.length} exercises
                              </span>
                              <span>
                                <Target size={14} />
                                {plannedSets} planned sets
                              </span>
                            </div>

                            <ChevronRight
                              size={18}
                              className="row-arrow"
                            />
                          </div>
                        );
                      })
                    ) : (
                      <p>No workouts recorded yet.</p>
                    )}
                  </div>
                </section>
              </>
            )}

            <footer>
              No Cap Fitness <span>·</span> Your training, understood.
            </footer>
          </div>
        ) : activePage === "Exercise Library" ? (
          <ExerciseLibrary />
        ) : activePage === "Workout Builder" ? (
          <WorkoutBuilder />
        ) : activePage === "Workout Logger" ? (
          <WorkoutLogger />
        ) : activePage === "Exercise Intelligence" ? (
          <ExerciseIntelligence />
        ) : activePage === "Knowledge Library" ? (
          <KnowledgeLibrary />
        ) : (
          <div className="placeholder-page">
            <div className="placeholder-icon">
              <Brain size={30} />
            </div>
            <h2>{activePage}</h2>
            <p>
              This workspace is being connected to your backend APIs.
            </p>
            <span>MODULE IN DEVELOPMENT</span>
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={19} />
      </div>
      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

export default App;
