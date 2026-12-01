import { useEffect , useState } from "react";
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
  Clock3,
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
  { name: "Workout Logger", icon: Activity }
];

const activityData = [
  { day: "Mon", value: 3 },
  { day: "Tue", value: 5 },
  { day: "Wed", value: 4 },
  { day: "Thu", value: 7 },
  { day: "Fri", value: 5 },
  { day: "Sat", value: 8 },
  { day: "Sun", value: 6 },
];

const workouts = [
  { name: "Chest & Triceps", date: "November 27", exercises: 5, duration: "55 min" },
  { name: "Back & Biceps", date: "November 25", exercises: 6, duration: "62 min" },
  { name: "Shoulders & Core", date: "November 23", exercises: 5, duration: "48 min" },
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  useEffect(() => {
  const fetchExercises = async () => {
    try {
      const response = await api.get("/exercises/");

      console.log("Backend connected!");
      console.log("Exercises:", response.data);
    } catch (error) {
      console.error(
        "Backend connection failed:",
        error.response?.data || error.message
      );
    }
  };

  fetchExercises();
}, []);
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Activity size={23} /></div>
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
              className={`nav-item ${activePage === name ? "active" : ""}`}
              onClick={() => setActivePage(name)}
            >
              <Icon size={19} />
              <span>{name}</span>
              {activePage === name && <span className="active-indicator" />}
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
            Workspace <ChevronRight size={15} /> <strong>{activePage}</strong>
          </div>

          <div className="top-actions">
            <button className="icon-button"><Search size={19} /></button>
            <button className="icon-button"><Bell size={19} /></button>
            <div className="top-avatar">V</div>
          </div>
        </header>

        {activePage === "Dashboard" ? (
          <div className="page-content">
            <section className="welcome-section">
              <div>
                <div className="eyebrow">YOUR TRAINING WORKSPACE</div>
                <h1>Dashboard</h1>
                <p>Understand your training. Make better exercise decisions.</p>
              </div>

              <button className="primary-button">
                <Plus size={18} /> Create Workout
              </button>
            </section>

            <section className="stats-grid">
              <StatCard
                icon={Dumbbell}
                label="Total Workouts"
                value="12"
                note="Training sessions logged"
              />
              <StatCard
                icon={Target}
                label="Exercises Tracked"
                value="18"
                note="Across your workout history"
              />
              <StatCard
                icon={Flame}
                label="Training Consistency"
                value="4 days"
                note="Sample weekly activity"
              />
              <StatCard
                icon={Brain}
                label="Personal Insights"
                value="02"
                note="Based on your feedback"
              />
            </section>

            <section className="dashboard-grid">
              <div className="panel activity-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Training Activity</h3>
                    <p>Your weekly training overview</p>
                  </div>
                  <span className="period-label">LAST 7 DAYS</span>
                </div>

                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={activityData}>
                      <defs>
                        <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#9b83ff" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#9b83ff" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#292936" vertical={false} />
                      <XAxis dataKey="day" stroke="#777789" tickLine={false} axisLine={false} />
                      <YAxis stroke="#777789" tickLine={false} axisLine={false} />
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
                  <span className="insight-tag">PERSONAL RESPONSE</span>
                  <h4>Incline Dumbbell Press</h4>
                  <div className="score-row">
                    <strong>73<span>/100</span></strong>
                    <span className="score-status">Early signal</span>
                  </div>
                  <div className="score-track">
                    <div className="score-progress" />
                  </div>
                  <p>Based on 2 recorded training sessions.</p>
                </div>

                <button
                  className="text-button"
                  onClick={() => setActivePage("Exercise Intelligence")}
                >
                  Explore exercise insights <ArrowUpRight size={16} />
                </button>
              </div>
            </section>

            <section className="panel recent-panel">
              <div className="panel-heading">
                <div>
                  <h3>Recent Workouts</h3>
                  <p>Your latest training sessions</p>
                </div>
                <button className="text-button">View all <ArrowUpRight size={16} /></button>
              </div>

              <div className="workout-list">
                {workouts.map((workout) => (
                  <div className="workout-row" key={workout.name}>
                    <div className="workout-icon"><Dumbbell size={19} /></div>
                    <div className="workout-name">
                      <strong>{workout.name}</strong>
                      <span>{workout.date}</span>
                    </div>
                    <div className="workout-meta">
                      <span><Activity size={14} /> {workout.exercises} exercises</span>
                      <span><Clock3 size={14} /> {workout.duration}</span>
                    </div>
                    <ChevronRight size={18} className="row-arrow" />
                  </div>
                ))}
              </div>
            </section>

            <footer>
              No Cap Fitness <span>·</span> Your training, understood.
            </footer>
          </div>
        ) : activePage === "Exercise Library" ? (
           <ExerciseLibrary />
        ):activePage === "Workout Builder" ? (
          <WorkoutBuilder />
        ) : activePage === "Workout Logger" ? (
          <WorkoutLogger />
        ) : activePage === "Exercise Intelligence" ? (
          <ExerciseIntelligence />
        ) : activePage === "Knowledge Library" ? (
          <KnowledgeLibrary />
        ) : ( 
          <div className="placeholder-page">
            <div className="placeholder-icon"><Brain size={30} /></div>
            <h2>{activePage}</h2>
            <p>This workspace is being connected to your backend APIs.</p>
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
