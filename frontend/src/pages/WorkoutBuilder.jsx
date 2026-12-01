
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Dumbbell,
  Save,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import api from "../api/client";
import "./WorkoutBuilder.css";

function WorkoutBuilder() {
  const [exercises, setExercises] = useState([]);
  const [workouts, setWorkouts] = useState([]);

  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [muscleGroup, setMuscleGroup] = useState("Chest");
  const [notes, setNotes] = useState("");

  const [selectedExercises, setSelectedExercises] = useState([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState("");
  const [plannedSets, setPlannedSets] = useState(3);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [exerciseResponse, workoutResponse] = await Promise.all([
        api.get("/exercises/"),
        api.get("/workouts/"),
      ]);

      setExercises(exerciseResponse.data);
      setWorkouts(workoutResponse.data);
    } catch (err) {
      console.error(err);
      setError("Unable to load workout data. Check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addExercise = () => {
    const exercise = exercises.find(
      (item) => item.id === Number(selectedExerciseId)
    );

    if (!exercise) return;

    if (selectedExercises.some((item) => item.exercise_id === exercise.id)) {
      setError("This exercise is already in your workout.");
      return;
    }

    setError("");
    setSuccess("");

    setSelectedExercises((previous) => [
      ...previous,
      {
        exercise_id: exercise.id,
        name: exercise.name,
        equipment: exercise.equipment,
        planned_sets: Number(plannedSets),
      },
    ]);

    setSelectedExerciseId("");
    setPlannedSets(3);
  };

  const removeExercise = (exerciseId) => {
    setSelectedExercises((previous) =>
      previous.filter((item) => item.exercise_id !== exerciseId)
    );
  };

  const updateSets = (exerciseId, value) => {
    setSelectedExercises((previous) =>
      previous.map((item) =>
        item.exercise_id === exerciseId
          ? { ...item, planned_sets: Number(value) }
          : item
      )
    );
  };

  const saveWorkout = async () => {
    if (!date || !muscleGroup) {
      setError("Please select a date and muscle group.");
      return;
    }

    if (selectedExercises.length === 0) {
      setError("Add at least one exercise before saving.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload = {
        date,
        muscle_group: muscleGroup,
        notes,
        exercises: selectedExercises.map((item, index) => ({
          exercise_id: item.exercise_id,
          sequence: index + 1,
          planned_sets: item.planned_sets,
        })),
      };

      await api.post("/workouts/", payload);

      setSuccess("Workout saved successfully!");
      setSelectedExercises([]);
      setNotes("");

      const response = await api.get("/workouts/");
      setWorkouts(response.data);
    } catch (err) {
      console.error("Workout save error:", err);
      setError(
        err.response?.data?.detail || "Unable to save workout."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteWorkout = async (workoutId) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete Workout #${workoutId}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(workoutId);
      setError("");
      setSuccess("");

      await api.delete(`/workouts/${workoutId}`);

      setWorkouts((previous) =>
        previous.filter((workout) => workout.id !== workoutId)
      );

      setSuccess(`Workout #${workoutId} deleted successfully.`);
    } catch (err) {
      console.error("Workout deletion error:", err);
      setError(
        err.response?.data?.detail || "Unable to delete workout."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="workout-message">
        <RefreshCw size={20} className="loading-icon" />
        Loading workout builder...
      </div>
    );
  }

  return (
    <div className="page-content workout-builder">

      <section className="welcome-section">
        <div>
          <div className="eyebrow">PLAN YOUR TRAINING</div>
          <h1>Workout Builder</h1>
          <p>Create workouts and organize your exercise sessions.</p>
        </div>
      </section>

      {error && <div className="workout-alert error">{error}</div>}
      {success && <div className="workout-alert success">{success}</div>}

      <div className="workout-layout">

        <section className="workout-panel">

          <div className="panel-heading">
            <CalendarDays size={19} />
            <h2>Workout Details</h2>
          </div>

          <label>Workout Date</label>
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />

          <label>Muscle Group</label>
          <select
            value={muscleGroup}
            onChange={(event) => setMuscleGroup(event.target.value)}
          >
            {[
              "Chest",
              "Back",
              "Shoulders",
              "Arms",
              "Legs",
              "Core",
              "Upper Body",
              "Lower Body",
              "Full Body",
            ].map((group) => (
              <option key={group} value={group}>{group}</option>
            ))}
          </select>

          <label>Workout Notes</label>
          <textarea
            placeholder="Add your workout notes..."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={3}
          />

          <div className="panel-heading exercise-heading">
            <Dumbbell size={19} />
            <h2>Add Exercises</h2>
          </div>

          <label>Select Exercise</label>
          <select
            value={selectedExerciseId}
            onChange={(event) => setSelectedExerciseId(event.target.value)}
          >
            <option value="">Choose an exercise</option>
            {exercises.map((exercise) => (
              <option key={exercise.id} value={exercise.id}>
                {exercise.name}
              </option>
            ))}
          </select>

          <label>Planned Sets</label>
          <input
            type="number"
            min="1"
            max="20"
            value={plannedSets}
            onChange={(event) => setPlannedSets(event.target.value)}
          />

          <button
            className="add-exercise-button"
            onClick={addExercise}
            disabled={
              !selectedExerciseId ||
              Number(plannedSets) < 1 ||
              Number(plannedSets) > 20
            }
          >
            <Plus size={17} />
            Add Exercise
          </button>

        </section>

        <section className="workout-panel selected-panel">

          <div className="selected-heading">
            <div>
              <div className="eyebrow">YOUR SESSION</div>
              <h2>Selected Exercises</h2>
            </div>

            <span className="exercise-count">
              {selectedExercises.length} Exercises
            </span>
          </div>

          {selectedExercises.length === 0 ? (
            <div className="empty-workout">
              <Dumbbell size={32} />
              <h3>No exercises added yet</h3>
              <p>Select exercises from the left panel to build your workout.</p>
            </div>
          ) : (
            <div className="selected-exercise-list">
              {selectedExercises.map((exercise, index) => (
                <div className="selected-exercise" key={exercise.exercise_id}>
                  <div className="exercise-number">{index + 1}</div>

                  <div className="selected-exercise-info">
                    <h3>{exercise.name}</h3>
                    <p>{exercise.equipment}</p>
                  </div>

                  <div className="sets-control">
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={exercise.planned_sets}
                      onChange={(event) =>
                        updateSets(exercise.exercise_id, event.target.value)
                      }
                    />
                    <span>sets</span>
                  </div>

                  <button
                    className="remove-exercise"
                    onClick={() => removeExercise(exercise.exercise_id)}
                    title="Remove exercise"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="workout-total">
            <span>Total Planned Sets</span>
            <strong>
              {selectedExercises.reduce(
                (total, item) => total + item.planned_sets,
                0
              )}
            </strong>
          </div>

          <button
            className="save-workout-button"
            onClick={saveWorkout}
            disabled={saving || selectedExercises.length === 0}
          >
            <Save size={17} />
            {saving ? "Saving Workout..." : "Save Workout"}
          </button>

        </section>
      </div>

      <section className="workout-panel saved-workouts-panel">
        <div className="selected-heading">
          <div>
            <div className="eyebrow">YOUR TRAINING HISTORY</div>
            <h2>Saved Workouts</h2>
          </div>

          <button className="refresh-workouts" onClick={fetchData}>
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {workouts.length === 0 ? (
          <div className="empty-workout">
            <p>No saved workouts yet.</p>
          </div>
        ) : (
          <div className="saved-workout-list">
            {workouts.map((workout) => (
              <div className="saved-workout" key={workout.id}>
                <div>
                  <h3>{workout.muscle_group}</h3>
                  <p>{workout.date}</p>
                </div>

                <div className="saved-workout-actions">
                  <span>Workout #{workout.id}</span>

                  <button
                    className="remove-exercise"
                    onClick={() => deleteWorkout(workout.id)}
                    disabled={deletingId === workout.id}
                    title="Delete workout"
                    aria-label={`Delete workout ${workout.id}`}
                  >
                    {deletingId === workout.id ? (
                      <RefreshCw size={17} className="loading-icon" />
                    ) : (
                      <Trash2 size={17} />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default WorkoutBuilder;
