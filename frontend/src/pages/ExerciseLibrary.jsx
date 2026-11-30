
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Dumbbell,
  SlidersHorizontal,
  RefreshCw,
} from "lucide-react";

import api from "../api/client";
import "./ExerciseLibrary.css";

function ExerciseLibrary() {
  // Exercises received from the FastAPI backend
  const [exercises, setExercises] = useState([]);

  // Search and filter states
  const [search, setSearch] = useState("");
  const [equipment, setEquipment] = useState("All");
  const [difficulty, setDifficulty] = useState("All");

  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch exercises when the component first loads
  const fetchExercises = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/exercises/");

      setExercises(response.data);
    } catch (err) {
      console.error("Exercise library error:", err);

      setError(
        "Unable to load exercises. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExercises();
  }, []);

  // Generate equipment filter options from backend data
  const equipmentOptions = useMemo(() => {
    const uniqueEquipment = [
      ...new Set(
        exercises
          .map((exercise) => exercise.equipment)
          .filter(Boolean)
      ),
    ];

    return ["All", ...uniqueEquipment.sort()];
  }, [exercises]);

  // Apply search and filters
  const filteredExercises = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return exercises.filter((exercise) => {
      const name = (exercise.name || "").toLowerCase();
      const movement = (
        exercise.movement_pattern || ""
      ).toLowerCase();

      const matchesSearch =
        name.includes(searchTerm) ||
        movement.includes(searchTerm);

      const matchesEquipment =
        equipment === "All" ||
        exercise.equipment === equipment;

      const matchesDifficulty =
        difficulty === "All" ||
        exercise.difficulty === difficulty;

      return (
        matchesSearch &&
        matchesEquipment &&
        matchesDifficulty
      );
    });
  }, [exercises, search, equipment, difficulty]);

  // Loading state
  if (loading) {
    return (
      <div className="library-message">
        <RefreshCw className="loading-icon" size={22} />
        <p>Loading exercise library...</p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="library-message error">
        <p>{error}</p>

        <button
          className="retry-button"
          onClick={fetchExercises}
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="page-content exercise-library">

      {/* Page heading */}
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            YOUR EXERCISE DATABASE
          </div>

          <h1>Exercise Library</h1>

          <p>
            Explore exercises and understand their movement patterns.
          </p>
        </div>
      </section>

      {/* Library statistics */}
      <div className="library-summary">

        <div className="summary-card">
          <strong>{exercises.length}</strong>
          <span>Total Exercises</span>
        </div>

        <div className="summary-card">
          <strong>{filteredExercises.length}</strong>
          <span>Matching Exercises</span>
        </div>

        <div className="summary-card">
          <strong>{equipmentOptions.length - 1}</strong>
          <span>Equipment Types</span>
        </div>

      </div>

      {/* Search and filters */}
      <section className="library-controls">

        <div className="library-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search exercises or movement patterns..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="library-filter">
          <SlidersHorizontal size={17} />

          <select
            value={equipment}
            onChange={(event) => setEquipment(event.target.value)}
          >
            {equipmentOptions.map((item) => (
              <option key={item} value={item}>
                {item === "All" ? "All Equipment" : item}
              </option>
            ))}
          </select>
        </div>

        <div className="library-filter">
          <select
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
          >
            <option value="All">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>

        <button
          className="reset-filters"
          onClick={() => {
            setSearch("");
            setEquipment("All");
            setDifficulty("All");
          }}
          title="Reset filters"
        >
          <RefreshCw size={16} />
        </button>

      </section>

      {/* Exercise cards */}
      {filteredExercises.length === 0 ? (

        <div className="library-message">
          <Search size={24} />
          <p>No exercises match your search or filters.</p>
        </div>

      ) : (

        <section className="exercise-grid">

          {filteredExercises.map((exercise) => {

            const difficultyClass = (
              exercise.difficulty || "beginner"
            ).toLowerCase();

            return (
              <article
                className="exercise-card"
                key={exercise.id}
              >

                <div className="exercise-card-top">

                  <div className="exercise-card-icon">
                    <Dumbbell size={21} />
                  </div>

                  <span
                    className={`difficulty ${difficultyClass}`}
                  >
                    {exercise.difficulty || "Not specified"}
                  </span>

                </div>

                <h3>{exercise.name}</h3>

                <p className="movement-label">
                  {exercise.movement_pattern || "Movement not specified"}
                </p>

                <div className="exercise-card-footer">
                  <span>
                    {exercise.equipment || "Equipment not specified"}
                  </span>

                  <span>
                    Exercise #{exercise.id}
                  </span>
                </div>

              </article>
            );
          })}

        </section>
      )}

    </div>
  );
}

export default ExerciseLibrary;
